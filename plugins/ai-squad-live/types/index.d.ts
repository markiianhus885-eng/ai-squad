export type StageKey = 'plan' | 'research' | 'verify' | 'execute' | 'final'
export type StageState = 'wait' | 'run' | 'done' | 'fail' | 'skip'

export type SquadRun = {
  mode: 'full' | 'fast' | 'deep'
  startedAt: number
  finishedAt: number | null
  stages: Record<StageKey, StageState>
  running: Record<StageKey, number>
  searches: number
  pages: number
  facts: number
  verdict: string | null
  loops: number
}

declare module 'claude-code' {
  interface PluginState {
    'ai-squad-live': { run: SquadRun | null; isHidden: boolean }
  }
}
