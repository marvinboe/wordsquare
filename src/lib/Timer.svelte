<script>
  let { duration } = $props(); // seconds

  let remaining = $state(duration);
  let running = $state(false);
  let finished = $state(false);
  let interval = null;
  let endAt = 0;

  // When the configured duration changes while the timer is idle, pick it up.
  $effect(() => {
    if (!running) {
      remaining = duration;
      finished = false;
    }
  });

  // Clean up the interval when the component is destroyed.
  $effect(() => {
    return () => {
      if (interval) clearInterval(interval);
    };
  });

  function tick() {
    // Timestamp-based, so it stays accurate across slow frames / tab switches.
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    remaining = left;
    if (left <= 0) {
      running = false;
      finished = true;
      clearInterval(interval);
      interval = null;
    }
  }

  function start() {
    if (finished || remaining <= 0) {
      remaining = duration;
      finished = false;
    }
    endAt = Date.now() + remaining * 1000;
    running = true;
    interval = setInterval(tick, 200);
  }

  function pause() {
    running = false;
    if (interval) clearInterval(interval);
    interval = null;
  }

  function reset() {
    pause();
    remaining = duration;
    finished = false;
  }

  let display = $derived(
    `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
  );
</script>

<div class="timer" class:finished>
  <div class="clock" aria-live="polite">{display}</div>
  <div class="status">
    {#if finished}Time's up!{:else if running}Running{:else}Paused{/if}
  </div>
  <div class="controls">
    {#if running}
      <button onclick={pause}>Pause</button>
    {:else}
      <button onclick={start}>Start</button>
    {/if}
    <button onclick={reset} disabled={remaining === duration && !running && !finished}>Reset</button>
  </div>
</div>

<style>
  .timer {
    display: flex;
    flex-direction: column; /* desktop: right sidebar */
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    background: #171c22;
    color: #eee;
    padding: 1rem;
    border-left: 1px solid #2b333d;
  }

  .clock {
    font-size: 2.4rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.05em;
  }

  .status {
    font-size: 0.85rem;
    color: #9aa7b4;
  }

  .finished .clock {
    color: #ff8a8a;
  }

  .finished .status {
    color: #ff8a8a;
  }

  .controls {
    display: flex;
    gap: 0.5rem;
  }

  button {
    padding: 0.4rem 0.9rem;
    font-size: 0.9rem;
    color: #eee;
    background: #2b333d;
    border: 1px solid #4a5560;
    border-radius: 6px;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background: #38424d;
  }

  button:disabled {
    opacity: 0.5;
    cursor: default;
  }

  /* Small screens: bottom bar, laid out horizontally. */
  @media (max-width: 767px) {
    .timer {
      flex-direction: row;
      justify-content: center;
      gap: 1rem;
      padding: 0.6rem 1rem;
      border-left: none;
      border-top: 1px solid #2b333d;
    }

    .clock {
      font-size: 1.6rem;
    }
  }
</style>