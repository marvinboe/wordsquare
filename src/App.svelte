<script>
  import { createBoard } from './lib/board.js';
  import { untrack } from 'svelte';
  import { DEFAULT_DICE } from './lib/defaults.js';
  import ConfigDialog from './lib/ConfigDialog.svelte';

  const STORAGE_KEY = 'wordsquare.dice';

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

  let container = $state(null);
  let board = null;
  let dice = $state(loadDice() ?? DEFAULT_DICE.map((die) => [...die]));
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

  function applyDice(newDice) {
    dice = newDice;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newDice));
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
</main>

{#if showConfig}
  <ConfigDialog dice={dice} onApply={applyDice} onCancel={() => (showConfig = false)} />
{/if}

<style>
  main {
    display: flex;
    flex-direction: column;
    height: 100vh;
    font-family: system-ui, sans-serif;
  }

  header {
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
    flex: 1;
    min-height: 0;
  }
</style>