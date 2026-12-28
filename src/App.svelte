<script>
  import { createBoard } from './lib/board.js';

  let container = $state(null);
  let board = null;

  $effect(() => {
    if (!container) return;
    board = createBoard(container);
    return () => {
      board?.destroy();
      board = null;
    };
  });
</script>

<main>
  <header>
    <h1>Boggle</h1>
    <button onclick={() => board?.shuffle()}>Shuffle</button>
  </header>
  <div class="board-container" bind:this={container}></div>
</main>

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