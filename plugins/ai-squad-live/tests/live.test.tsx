import { expect, mock, test } from 'claude-code/testing'

const MAIN_DONE = { answer: 'done', durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' } as const
const BAND = { plugin: 'ai-squad-live', component: 'AbovePrompt', props: {} } as const

async function bandText($: any, surface: 'terminal' | 'desktop'): Promise<string> {
  const ui = await $.ui.mount({ ...BAND, surface })
  const texts = await ui.findAll({ type: 'Text' })
  await ui.unmount()
  return texts.map((t: { text: string }) => t.text).join('')
}

for (const surface of ['terminal', 'desktop'] as const) {
  test(`fast run: stages, counters and verdict on ${surface}`, async ($, on) => {
    const clock = mock.clock(on, { now: 1_000 })
    on('prompt.submit', (_, e) => ({ text: e.text }))
    on('turn.complete', (_, e) => ({ text: e.answer }))
    let n = 0
    on('agent.spawn', () => ({ model: 'sonnet', agentId: `a${++n}` }))
    on('agent.report', (_, e) => ({ text: e.text }))
    on('tool.call', () => ({ result: 'ok' }) as any)

    expect(await bandText($, surface)).toBe('')

    await $.prompt.submit({ text: '/ai-squad:squad --fast q', command: { name: 'ai-squad:squad', args: '--fast q' } } as any)
    let t = await bandText($, surface)
    expect(t).toContain('AI·SQUAD FAST')
    expect(t).toContain('○ PLAN')

    const spawn = (type: string) => $.agent.spawn({ prompt: 'p', description: 'd', subagentType: type } as any)
    const report = (id: string, type: string, text: string) =>
      $.agent.report({ agentId: id, subagentType: type, provider: { plugin: 'ai-squad', tier: 'user' } as any, status: 'completed', text })

    const p = await spawn('ai-squad:planner')
    expect(await bandText($, surface)).toContain('◉ PLAN')
    await report(p.agentId!, 'ai-squad:planner', 'GOAL: x')

    const r1 = await spawn('ai-squad:researcher')
    const r2 = await spawn('ai-squad:researcher')
    t = await bandText($, surface)
    expect(t).toContain('✔ PLAN')
    expect(t).toContain('◉ RESEARCH ×2')

    await $.tool.call({ tool: 'WebSearch', query: 'x', agentId: r1.agentId } as any)
    await $.tool.call({ tool: 'WebFetch', url: 'https://example.com', prompt: 'x', agentId: r2.agentId } as any)
    await $.tool.call({ tool: 'WebFetch', url: 'https://example.com', prompt: 'x' } as any) // main loop: not counted

    await report(r1.agentId!, 'ai-squad:researcher', ' F1.1 a | source\n F1.2 b | source')
    await report(r2.agentId!, 'ai-squad:researcher', ' F2.1 c | source')

    await $.turn.complete({ ...MAIN_DONE, agentId: r1.agentId })
    expect(await bandText($, surface)).not.toContain('done in')
    const v = await spawn('ai-squad:verifier')
    await report(v.agentId!, 'ai-squad:verifier', 'MODE: RESEARCH\nVERDICT: PASS\nSCORE: 90')

    await clock.advance(83_000)
    await $.turn.complete(MAIN_DONE)
    t = await bandText($, surface)
    expect(t).toContain('done in 1m 23s')
    expect(t).toContain('✔ RESEARCH')
    expect(t).toContain('✔ VERIFY')
    expect(t).toContain('– EXECUTE')
    expect(t).toContain('– FINAL')
    expect(t).toContain('1 searches')
    expect(t).toContain('1 pages')
    expect(t).toContain('3 facts')
    expect(t).toContain('PASS 90%')
    expect(t).toContain('done in')
  })

  test(`failed check, repair loop and final stage on ${surface}`, async ($, on) => {
    mock.clock(on, { now: 1_000 })
    on('prompt.submit', (_, e) => ({ text: e.text }))
    on('turn.complete', (_, e) => ({ text: e.answer }))
    let n = 0
    on('agent.spawn', () => ({ model: 'sonnet', agentId: `b${++n}` }))
    on('agent.report', (_, e) => ({ text: e.text }))

    await $.prompt.submit({ text: '/ai-squad:squad x', command: { name: 'ai-squad:squad', args: 'x' } } as any)
    const spawn = (type: string) => $.agent.spawn({ prompt: 'p', description: 'd', subagentType: type } as any)
    const report = (id: string, type: string, text: string) =>
      $.agent.report({ agentId: id, subagentType: type, provider: { plugin: 'ai-squad', tier: 'user' } as any, status: 'completed', text })

    for (const [type, text] of [
      ['ai-squad:planner', 'GOAL'],
      ['ai-squad:researcher', ' F1.1 a'],
    ] as const) { const a = await spawn(type); await report(a.agentId!, type, text) }

    const v1 = await spawn('ai-squad:verifier')
    await report(v1.agentId!, 'ai-squad:verifier', 'VERDICT: FAIL\nSCORE: 40')
    let t = await bandText($, surface)
    expect(t).toContain('✗ VERIFY')
    expect(t).toContain('FAIL 40%')

    const r = await spawn('ai-squad:researcher'); await report(r.agentId!, 'ai-squad:researcher', ' F1.2 b')
    const v2 = await spawn('ai-squad:verifier'); await report(v2.agentId!, 'ai-squad:verifier', 'VERDICT: PASS\nSCORE: 100')
    const e = await spawn('ai-squad:executor')
    const f = await spawn('ai-squad:verifier')
    t = await bandText($, surface)
    expect(t).toContain('✔ VERIFY')
    expect(t).toContain('◉ EXECUTE')
    expect(t).toContain('◉ FINAL')
    expect(t).toContain('1 repair loop')
    await report(e.agentId!, 'ai-squad:executor', 'ARTIFACTS')
    await report(f.agentId!, 'ai-squad:verifier', 'VERDICT: PASS\nSCORE: 100')
    await $.turn.complete(MAIN_DONE)
    t = await bandText($, surface)
    expect(t).toContain('✔ FINAL')
    expect(t).toContain('2 facts')
  })

  test(`other agents and commands leave no band on ${surface}`, async ($, on) => {
    mock.clock(on)
    on('prompt.submit', (_, e) => ({ text: e.text }))
    on('turn.complete', (_, e) => ({ text: e.answer }))
    on('agent.spawn', () => ({ model: 'sonnet', agentId: 'x1' }))
    await $.prompt.submit({ text: 'hello' } as any)
    await $.agent.spawn({ prompt: 'p', description: 'd', subagentType: 'Explore' } as any)
    expect(await bandText($, surface)).toBe('')
  })
}
