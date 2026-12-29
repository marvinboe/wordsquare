<script>
  import { createBoard } from './lib/board.js';
  import { untrack } from 'svelte';
  import { DEFAULT_DICE } from './lib/defaults.js';
  import ConfigDialog from './lib/ConfigDialog.svelte';
  import Timer from './lib/Timer.svelte';

  const STORAGE_KEY = 'wordsquare.dice';
  const TIMER_KEY = 'wordsquare.timerDuration';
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
            die.every((l) => /^[A-Z]$/.test(l))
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

  let container = $state(null);
  let board = null;
  let dice = $state(loadDice() ?? DEFAULT_DICE.map((die) => [...die]));
  let timerDuration = $state(loadDuration() ?? DEFAULT_DURATION);
  let showConfig = $state(false);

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

  function applyDice(newDice, newDuration) {
    dice = newDice;
    timerDuration = newDuration;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newDice));
    localStorage.setItem(TIMER_KEY, String(newDuration));
    board?.setDice(newDice);
    showConfig = false;
  }
</script>

<main>
  <header>
    <h1>Wordquare</h1>
    <div class="header-buttons">
      <button onclick={() => (showConfig = true)}>Configure</button>
      <button onclick={() => board?.shuffle()}>Shuffle</button>
    </div>
  </header>
  <div class="board-container" bind:this={container}></div>
  <Timer duration={timerDuration} class="timer-slot" />
</main>

{#if showConfig}
  <ConfigDialog
    dice={dice}
    duration={timerDuration}
    onApply={applyDice}
    onCancel={() => (showConfig = false)}
  />
{/if}

<style>
  main {
    display: grid;
    height: 100vh;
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
  }

  .timer-slot {
    grid-area: timer;
  }
</style>