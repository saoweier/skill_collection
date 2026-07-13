export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const { getIngestionSchedulerStatus, runSkillIngestion, ingestionIntervalMs } = await import('./lib/ingestion');
  const g = globalThis as unknown as { __ingestionTimerRegistered?: boolean };

  if (g.__ingestionTimerRegistered) return;
  g.__ingestionTimerRegistered = true;

  const intervalMs = ingestionIntervalMs();

  const scheduleNext = (delay: number) => {
    const state = (globalThis as unknown as { __ingestionScheduler?: { nextRunAt?: string } }).__ingestionScheduler;
    if (state) state.nextRunAt = new Date(Date.now() + delay).toISOString();
    setTimeout(async () => {
      try {
        await runSkillIngestion(undefined, 'auto');
      } catch (error) {
        console.error('[ingestion] scheduled run failed:', error);
      } finally {
        scheduleNext(intervalMs);
      }
    }, delay).unref();
  };

  const status = getIngestionSchedulerStatus();
  const lastRunAt = status.lastRunAt ? Date.parse(status.lastRunAt) : 0;
  const elapsed = Date.now() - lastRunAt;
  const initialDelay = elapsed >= intervalMs ? 30_000 : intervalMs - elapsed;
  scheduleNext(initialDelay);
}
