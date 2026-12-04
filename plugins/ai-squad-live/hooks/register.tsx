import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { SquadRun, StageKey, StageState } from '../types'

const runAtom = atom({ plugin: 'ai-squad-live', key: 'run' } as const, null)
const isHidden = atom({ plugin: 'ai-squad-live', key: 'isHidden' } as const, false)

const ORDER: StageKey[] = ['plan', 'research', 'verify', 'execute', 'final']
const LABEL: Record<StageKey, string> = {
  plan: 'PLAN', research: 'RESEARCH', verify: 'VERIFY', execute: 'EXECUTE', final: 'FINAL',
}
const GLYPH: Record<StageState, string> = { wait: '○', run: '◉', done: '✔', fail: '✗', skip: '–' }
const COLOR: Record<StageState, string> = {
  wait: '#6a78c8', run: '#00e5ff', done: '#2bff9a', fail: '#ff3d6e', skip: '#4a5080',
}
const ACCENT = '#7c5cff'

const blank = (): Record<StageKey, number> => ({ plan: 0, research: 0, verify: 0, execute: 0, final: 0 })

function freshRun(mode: SquadRun['mode'], now: number): SquadRun {
  return {
    mode, startedAt: now, finishedAt: null,
    stages: { plan: 'wait', research: 'wait', verify: 'wait', execute: 'wait', final: 'wait' },
    running: blank(), searches: 0, pages: 0, facts: 0, verdict: null, loops: 0,
  }
}

function modeOf(args: string): SquadRun['mode'] {
  const a = args.trim()
  if (/^(--fast|-f)\b/.test(a)) return 'fast'
  if (/^(--deep|-d)\b/.test(a)) return 'deep'
  return 'full'
}

const SQUAD_AGENT = /^ai-squad:(planner|researcher|verifier|executor)$/
const SQUAD_COMMAND = /^ai-squad:(squad|compare)$/

function fmt(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`
}

export const register: Register = on => {
  // agentId → stage, for counting tool calls and closing stages on report
  const agents = new Map<string, StageKey>()

  on('prompt.submit', async ($, e, next) => {
    const name = e.command?.name ?? ''
    if (SQUAD_COMMAND.test(name)) {
      agents.clear()
      const now = await $.clock.now()
      await update($, runAtom, () => freshRun(modeOf(e.command?.args ?? ''), now))
      await update($, isHidden, () => false)
    }
    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    const result = await next(e)
    const m = SQUAD_AGENT.exec(e.subagentType)
    if (!m || result.agentId === undefined) return result
    const now = await $.clock.now()
    const role = m[1]
    await update($, runAtom, prev => {
      const run: SquadRun = prev && prev.finishedAt === null ? structuredClone(prev) : freshRun('full', now)
      let stage: StageKey =
        role === 'planner' ? 'plan' : role === 'researcher' ? 'research' : role === 'executor' ? 'execute' : 'verify'
      // a verifier after the executor started is the final check
      if (stage === 'verify' && run.stages.execute !== 'wait' && run.stages.execute !== 'skip') stage = 'final'
      run.stages[stage] = 'run'
      run.running[stage] += 1
      // anything earlier that never ran was skipped
      for (const k of ORDER.slice(0, ORDER.indexOf(stage))) if (run.stages[k] === 'wait') run.stages[k] = 'skip'
      agents.set(result.agentId as string, stage)
      return run
    })
    return result
  })

  on('agent.report', async ($, e, next) => {
    const stage = agents.get(e.agentId)
    if (stage !== undefined) {
      const facts = (e.text.match(/^\s*F\d+\.\d+/gm) ?? []).length
      const verdict = /VERDICT:\s*(PASS|FAIL)/.exec(e.text)?.[1] ?? null
      const score = /SCORE:\s*(\d{1,3})/.exec(e.text)?.[1]
      await update($, runAtom, prev => {
        if (!prev) return prev
        const run = structuredClone(prev)
        run.running[stage] = Math.max(0, run.running[stage] - 1)
        if (stage === 'research') run.facts += facts
        let state: StageState = e.status === 'completed' ? 'done' : 'fail'
        if (verdict !== null) {
          run.verdict = score ? `${verdict} ${score}%` : verdict
          if (verdict === 'FAIL') { state = 'fail'; run.loops += 1 }
        }
        if (run.running[stage] === 0) run.stages[stage] = state
        return run
      })
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const stage = e.agentId === undefined ? undefined : agents.get(e.agentId)
    if (stage !== undefined && (e.tool === 'WebSearch' || e.tool === 'WebFetch')) {
      const isSearch = e.tool === 'WebSearch'
      await update($, runAtom, prev => {
        if (!prev) return prev
        return isSearch ? { ...prev, searches: prev.searches + 1 } : { ...prev, pages: prev.pages + 1 }
      })
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    // subagents end turns too; only the main conversation's turn ends a run
    if (e.agentId !== undefined) return next(e)
    const run = await read($, runAtom)
    if (run && run.finishedAt === null && ORDER.every(k => run.running[k] === 0) && run.stages.plan !== 'wait') {
      const now = await $.clock.now()
      await update($, runAtom, prev => {
        if (!prev) return prev
        const done = structuredClone(prev)
        done.finishedAt = now
        for (const k of ORDER) if (done.stages[k] === 'wait') done.stages[k] = 'skip'
        return done
      })
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const run = await read($, runAtom)
    if (e.props.hasSurvey || run === null || (await read($, isHidden))) return next(e)

    const { Box, Text, Button } = $.ui.resolve(e)
    const now = await $.clock.now()
    const elapsed = fmt((run.finishedAt ?? now) - run.startedAt)
    const isDone = run.finishedAt !== null
    const tag = run.mode === 'full' ? '' : ` ${run.mode.toUpperCase()}`
    const sep = <Text color="#4a5080"> · </Text>

    return (
      <Box flexDirection="column">
        <Box>
          <Text color={ACCENT} weight="bold">◈ AI·SQUAD{tag}  </Text>
          {ORDER.map((k, i) => (
            <Text key={k} color={COLOR[run.stages[k]]}>
              {i > 0 ? ' · ' : ''}
              {GLYPH[run.stages[k]]} {LABEL[k]}
              {run.running[k] > 1 ? ` ×${run.running[k]}` : ''}
            </Text>
          ))}
        </Box>
        <Box>
          <Text dimColor>
            {'   '}▸ {run.searches} searches{' · '}{run.pages} pages{' · '}{run.facts} facts
            {run.verdict ? ` · ◬ ${run.verdict}` : ''}
            {run.loops > 0 ? ` · ${run.loops} repair loop${run.loops > 1 ? 's' : ''}` : ''}
            {' · '}{isDone ? `done in ${elapsed}` : elapsed}{'  '}
          </Text>
          {isDone ? <Button key="hide" label="Hide" onPress={() => update($, isHidden, () => true)} /> : null}
        </Box>
      </Box>
    )
  })
}
