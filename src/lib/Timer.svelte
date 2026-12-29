<script>
  import { untrack } from 'svelte';

  let { duration, soundEnabled = true, onFinish } = $props(); // duration in seconds

  let remaining = $state(0);
  let running = $state(false);
  let finished = $state(false);
  let interval = null;
  let endAt = 0;

  // ---- notification sound (generated with WebAudio, no asset files) ----
  let audioCtx = null;

  // Create/resume the AudioContext early (from a user gesture, i.e. the
  // Start button) so playback at timer end is not blocked by autoplay rules.
  function primeAudio() {
    if (!soundEnabled) return;
    try {
      audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch {
      /* no audio available — stay silent */
    }
  }

  // Short two-tone chime.
  function playEndSound() {
    if (!soundEnabled || !audioCtx) return;
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      [880, 659.25].forEach((freq, i) => {
        const t = now + i * 0.18;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    } catch {
      /* ignore */
    }
  }

  // Sync the idle timer with the configured duration. Runs on mount and
  // whenever `duration` changes. untrack() keeps `running`/`finished` out of
  // the effect's dependencies, so pausing or finishing does NOT reset the
  // countdown.
  $effect(() => {
    const d = duration;
    untrack(() => {
      if (!running) {
        remaining = d;
        finished = false;
      }
    });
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
      playEndSound();
      onFinish?.();
    }
  }

  function start() {
    if (finished || remaining <= 0) {
      remaining = duration;
      finished = false;
    }
    primeAudio(); // user gesture — safe moment to set up audio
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

<div class={finished ? 'timer finished' : 'timer'}>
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
    grid-area: timer; /* placed by App.svelte's grid template areas */
    min-width: 0; /* don't blow out the grid column on narrow screens */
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

  /* Small screens: bottom bar, laid out horizontally, larger fonts for touch. */
  @media (max-width: 767px) {
    .timer {
      flex-direction: row;
      justify-content: center;
      gap: 1rem;
      padding: 0.75rem 0.75rem;
      border-left: none;
      border-top: 1px solid #2b333d;
    }

    .clock {
      font-size: 2rem;
    }

    .status {
      font-size: 1rem;
    }

    button {
      padding: 0.55rem 1.05rem;
      font-size: 1.05rem;
    }
  }
</style>