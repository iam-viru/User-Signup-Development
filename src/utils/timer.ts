export interface Countdown {
  start(): void;
  stop(): void;
}

/**
 * Creates a countdown driven by a server-issued expiry timestamp.
 * Survives page refreshes because it derives remaining time from the
 * absolute `expiresAt` value rather than a client-started duration.
 */
export function createCountdown(
  expiresAt: number,
  onTick: (msRemaining: number) => void,
  onExpire: () => void,
): Countdown {
  let intervalId: ReturnType<typeof setInterval> | null = null;

  function tick() {
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      stop();
      onExpire();
    } else {
      onTick(remaining);
    }
  }

  function start() {
    if (intervalId !== null) return;
    tick(); // fire immediately so UI shows correct value on mount
    intervalId = setInterval(tick, 1000);
  }

  function stop() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  return { start, stop };
}

/** Format milliseconds as "M:SS" */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
