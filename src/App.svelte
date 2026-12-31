<script>
  import { createBoard } from './lib/board.js';
  import { untrack } from 'svelte';
  import { DEFAULT_DICE } from './lib/defaults.js';
  import { LETTER_RE } from './lib/letters.js';
  import ConfigDialog from './lib/ConfigDialog.svelte';
  import Timer from './lib/Timer.svelte';

  const STORAGE_KEY = 'wordsquare.dice';
  const TIMER_KEY = 'wordsquare.timerDuration';
  const SOUND_KEY = 'wordsquare.sound';
  const DEFAULT_DURATION = 120; // 2 minutes

  // Load saved dice from localStorage, falling back to the built-in defaults.
  // Anything malformed is discarded in favour of the defaults.
  function loadDice() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      const ok =
        Array.isArray(data) &&
        data.length === 16 &&
        data.every(
          (die) =>
            Array.isArray(die) &&
            die.length === 6 &&
            die.every((l) => LETTER_RE.test(l))
        );
      return ok ? data : null;
    } catch {
      return null;
    }
  }

  function loadDuration() {
    try {
      const v = parseInt(localStorage.getItem(TIMER_KEY), 10);
      return Number.isInteger(v) && v > 0 && v <= 3599 ? v : null;
    } catch {
      return null;
    }
  }

  function loadSound() {
    const v = localStorage.getItem(SOUND_KEY);
    return v === null ? true : v === '1';
  }

  let container = $state(null);
  let board = null;
  let dice = $state(loadDice() ?? DEFAULT_DICE.map((die) => [...die]));
  let timerDuration = $state(loadDuration() ?? DEFAULT_DURATION);
  let soundEnabled = $state(loadSound());
  let showConfig = $state(false);
  let showFinished = $state(false);

  $effect(() => {
    if (!container) return;
    // Board is created once per container; letter changes go through
    // board.setDice() so positions/orientations aren't reset.
    board = createBoard(container, untrack(() => dice));
    return () => {
      board?.destroy();
      board = null;
    };
  });

  function applyDice(newDice, newDuration, newSound) {
    dice = newDice;
    timerDuration = newDuration;
    soundEnabled = newSound;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newDice));
    localStorage.setItem(TIMER_KEY, String(newDuration));
    localStorage.setItem(SOUND_KEY, newSound ? '1' : '0');
    board?.setDice(newDice);
    showConfig = false;
  }

  function onKeydown(e) {
    if (e.key === 'Escape') showFinished = false;
  }
</script>

<svelte:window onkeydown={onKeydown} />

<main>
  <header>
    <h1>Wordsquare</h1>
    <div class="header-buttons">
      <button onclick={() => (showConfig = true)}>Configure</button>
      <button onclick={() => board?.shuffle()}>Shuffle</button>
    </div>
  </header>
  <div class="board-container" bind:this={container}></div>
  <Timer
    duration={timerDuration}
    soundEnabled={soundEnabled}
    onFinish={() => (showFinished = true)}
  />
</main>

{#if showFinished}
  <!-- Backdrop: click-outside closes the popup; Escape is handled by the
       window-level onKeydown above, so no per-element keyboard handler needed. -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="overlay"
    onclick={(e) => e.target === e.currentTarget && (showFinished = false)}
  >
    <div class="finished-card" role="alertdialog" aria-label="Game finished">
      <h2>Time's up!</h2>
      <p>Tap outside this box to continue.</p>
    </div>
  </div>
{/if}

{#if showConfig}
  <ConfigDialog
    dice={dice}
    duration={timerDuration}
    sound={soundEnabled}
    onApply={applyDice}
    onCancel={() => (showConfig = false)}
  />
{/if}

<style>
  main {
    display: grid;
    height: 100vh;
    height: 100dvh; /* dynamic viewport: fits above the mobile browser toolbar */
    overflow: hidden; /* the layout always fits the viewport — no page scroll */
    font-family: system-ui, sans-serif;

    /* Small screens: header / board / timer stacked — timer at the bottom. */
    grid-template-areas:
      'header'
      'board'
      'timer';
    grid-template-rows: auto 1fr auto;
  }

  /* Wide screens: timer moves to a sidebar on the right. */
  @media (min-width: 768px) {
    main {
      grid-template-areas:
        'header header'
        'board timer';
      grid-template-rows: auto 1fr;
      grid-template-columns: 1fr 230px;
    }
  }

  header {
    grid-area: header;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1.25rem;
    background: #171c22;
    color: #eee;
  }

  h1 {
    margin: 0;
    font-size: 1.2rem;
    letter-spacing: 0.05em;
  }

  .header-buttons {
    display: flex;
    gap: 0.5rem;
  }

  button {
    padding: 0.5rem 1.1rem;
    font-size: 1rem;
    color: #eee;
    background: #2b333d;
    border: 1px solid #4a5560;
    border-radius: 6px;
    cursor: pointer;
  }

  button:hover {
    background: #38424d;
  }

  .board-container {
    grid-area: board;
    min-height: 0;
    min-width: 0; /* don't let canvas width blow out the grid column */
  }

  /* End-of-timer popup: greys out everything, closes on outside click. */
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(10, 12, 15, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
    padding: 1rem;
  }

  .finished-card {
    background: #1f252d;
    color: #eee;
    border: 1px solid #3a444f;
    border-radius: 10px;
    padding: 1.5rem 2.5rem;
    text-align: center;
  }

  .finished-card h2 {
    margin: 0 0 0.4rem;
    font-size: 1.6rem;
  }

  .finished-card p {
    margin: 0;
    font-size: 0.85rem;
    color: #9aa7b4;
  }
</style>