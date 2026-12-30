<script>
  import { DEFAULT_DICE } from './defaults.js';
  import { LETTER_RE, normalizeLetterInput } from './letters.js';

  let { dice, duration, sound, onApply, onCancel } = $props();

  // Working copy of the *current* dice — edited locally, committed on "Apply".
  // The dialog is remounted every time it opens, so snapshotting the props
  // here (instead of tracking them reactively) is intentional.
  // svelte-ignore state_referenced_locally
  let draft = $state(dice.map((die) => [...die]));

  // Timer duration (seconds) and end-of-timer sound — committed on "Apply".
  // Same intentional-snapshot reasoning as `draft` above.
  // svelte-ignore state_referenced_locally
  let minutes = $state(Math.floor(duration / 60));
  // svelte-ignore state_referenced_locally
  let seconds = $state(duration % 60);
  // svelte-ignore state_referenced_locally
  let soundOn = $state(sound);

  // Replace the whole draft with the built-in default letters.
  function setToDefault() {
    draft = DEFAULT_DICE.map((die) => [...die]);
  }

  function setLetter(dieIdx, faceIdx, value) {
    // Normalize: a single A–Z letter, or the two-letter exception "Qu".
    draft[dieIdx][faceIdx] = normalizeLetterInput(value);
  }

  function valid() {
    return (
      draft.every((die) => die.length === 6 && die.every((l) => LETTER_RE.test(l))) &&
      durationValid()
    );
  }

  function durationValid() {
    const total = minutes * 60 + seconds;
    return (
      Number.isInteger(minutes) &&
      Number.isInteger(seconds) &&
      minutes >= 0 &&
      minutes <= 59 &&
      seconds >= 0 &&
      seconds <= 59 &&
      total > 0
    );
  }

  function apply() {
    if (!valid()) return;
    onApply(
      draft.map((die) => [...die]),
      minutes * 60 + seconds,
      soundOn
    );
  }

  // Close on Escape / backdrop click.
  function onKeydown(e) {
    if (e.key === 'Escape') onCancel();
  }
</script>

<svelte:window onkeydown={onKeydown} />

<!-- Backdrop: click-outside closes the dialog; Escape is handled by the
     window-level onKeydown above, so no per-element keyboard handler needed. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="backdrop" onclick={(e) => e.target === e.currentTarget && onCancel()}>
  <div class="dialog" role="dialog" aria-modal="true" aria-label="Configure dice letters">
    <h2>Dice letters</h2>
    <p class="hint">6 letters per die — one face may be the two-letter "Qu". "Set to default" restores the built-in letters.</p>

    <div class="grid">
      {#each draft as die, dieIdx (dieIdx)}
        <div class="die">
          <span class="die-num">{dieIdx + 1}</span>
          <div class="faces">
            {#each die as letter, faceIdx (faceIdx)}
              <input
                type="text"
                inputmode="text"
                maxlength="2"
                value={letter}
                aria-label="Die {dieIdx + 1}, letter {faceIdx + 1}"
                oninput={(e) => setLetter(dieIdx, faceIdx, e.target.value)}
              />
            {/each}
          </div>
        </div>
      {/each}
    </div>

    <div class="timer-row">
      <label for="timer-min">Timer duration</label>
      <input
        id="timer-min"
        type="number"
        min="0"
        max="59"
        bind:value={minutes}
        aria-label="Timer minutes"
      />
      <span>min</span>
      <input
        type="number"
        min="0"
        max="59"
        bind:value={seconds}
        aria-label="Timer seconds"
      />
      <span>s</span>
    </div>

    <label class="sound-row">
      <input type="checkbox" bind:checked={soundOn} />
      Play a sound when the timer ends
    </label>
    {#if !durationValid()}
      <p class="error">Timer duration must be between 1 second and 59 minutes.</p>
    {/if}

    {#if !valid() && durationValid()}
      <p class="error">Every die needs exactly 6 letters (A–Z, or "Qu").</p>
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

  .timer-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 1.25rem;
    font-size: 0.9rem;
    color: #9aa7b4;
  }

  .timer-row input {
    width: 4.5rem;
    padding: 0.35rem 0.5rem;
    font-size: 1rem;
    text-align: center;
    color: #eee;
    background: #262e37;
    border: 1px solid #3a444f;
    border-radius: 4px;
  }

  .timer-row input:focus {
    outline: 2px solid #6ea8ff;
  }

  .sound-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.9rem;
    font-size: 0.9rem;
    color: #eee;
    cursor: pointer;
  }

  .sound-row input {
    width: 1rem;
    height: 1rem;
    padding: 0;
    background: none;
    border: none;
    accent-color: #6ea8ff;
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