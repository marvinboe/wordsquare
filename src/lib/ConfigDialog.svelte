<script>
  import { DEFAULT_DICE } from './defaults.js';

  let { dice, onApply, onCancel } = $props();

  // Working copy of the *current* dice — edited locally, committed on "Apply".
  let draft = $state(dice.map((die) => [...die]));

  // Replace the whole draft with the built-in default letters.
  function setToDefault() {
    draft = DEFAULT_DICE.map((die) => [...die]);
  }

  function setLetter(dieIdx, faceIdx, value) {
    // Keep at most one character, uppercase it.
    const ch = value.slice(-1).toUpperCase();
    draft[dieIdx][faceIdx] = ch;
  }

  function valid() {
    return draft.every(
      (die) => die.length === 6 && die.every((l) => /^[A-Z]$/.test(l))
    );
  }

  function apply() {
    if (!valid()) return;
    onApply(draft.map((die) => [...die]));
  }

  // Close on Escape / backdrop click.
  function onKeydown(e) {
    if (e.key === 'Escape') onCancel();
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="backdrop" onclick={(e) => e.target === e.currentTarget && onCancel()}>
  <div class="dialog" role="dialog" aria-modal="true" aria-label="Configure dice letters">
    <h2>Dice letters</h2>
    <p class="hint">6 letters per die. "Set to default" restores the built-in letters.</p>

    <div class="grid">
      {#each draft as die, dieIdx (dieIdx)}
        <div class="die">
          <span class="die-num">{dieIdx + 1}</span>
          <div class="faces">
            {#each die as letter, faceIdx (faceIdx)}
              <input
                type="text"
                inputmode="text"
                maxlength="1"
                value={letter}
                aria-label="Die {dieIdx + 1}, letter {faceIdx + 1}"
                oninput={(e) => setLetter(dieIdx, faceIdx, e.target.value)}
              />
            {/each}
          </div>
        </div>
      {/each}
    </div>

    {#if !valid()}
      <p class="error">Every die needs exactly 6 letters (A–Z).</p>
    {/if}

    <div class="actions">
      <button class="secondary" onclick={setToDefault}>Set to default</button>
      <span class="spacer"></span>
      <button class="secondary" onclick={onCancel}>Cancel</button>
      <button onclick={apply} disabled={!valid()}>Apply</button>
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    padding: 1rem;
  }

  .dialog {
    background: #1f252d;
    color: #eee;
    border: 1px solid #3a444f;
    border-radius: 10px;
    padding: 1.25rem 1.5rem;
    max-width: 640px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
  }

  h2 {
    margin: 0 0 0.25rem;
    font-size: 1.2rem;
  }

  .hint {
    margin: 0 0 1rem;
    font-size: 0.85rem;
    color: #9aa7b4;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.75rem;
  }

  .die {
    background: #262e37;
    border: 1px solid #3a444f;
    border-radius: 8px;
    padding: 0.5rem;
  }

  .die-num {
    display: block;
    font-size: 0.75rem;
    color: #9aa7b4;
    margin-bottom: 0.35rem;
  }

  .faces {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 4px;
  }

  input {
    width: 100%;
    box-sizing: border-box;
    padding: 0.35rem 0;
    text-align: center;
    font-size: 1.05rem;
    font-weight: 700;
    text-transform: uppercase;
    color: #22262b;
    background: #f6efdd;
    border: 1px solid #d9cdb2;
    border-radius: 4px;
  }

  input:focus {
    outline: 2px solid #6ea8ff;
  }

  .error {
    color: #ff8a8a;
    font-size: 0.85rem;
    margin: 0.75rem 0 0;
  }

  .actions {
    display: flex;
    gap: 0.5rem;
    margin-top: 1.25rem;
  }

  .spacer {
    flex: 1;
  }

  button {
    padding: 0.5rem 1.1rem;
    font-size: 0.95rem;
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
</style>