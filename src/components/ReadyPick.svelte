<script lang="ts">
  import { href } from '../lib/router.svelte';
  import { app } from '../lib/state.svelte';
  import { STANDING_LABELS, type ReadyView } from '../lib/views';
  import WaitingNotes from './WaitingNotes.svelte';

  /** One of the curator's "Ready now" picks, with what can be done about it. */
  let { item, primary = true }: { item: ReadyView; primary?: boolean } = $props();

  const ref = $derived({ title: item.title, author: item.author, slug: item.slug });
  const notes = $derived(app.waitingFor(ref));
  const page = $derived(item.standing && 'book' in item.standing ? href({ name: 'book', slug: item.standing.book.slug }) : '');
</script>

<div class="line" data-testid="on-hand">
  <div>
    <strong>{#if page}<a href={page}>{item.title}</a>{:else}{item.title}{/if}</strong>{#if item.author}<span class="muted">{' '}· {item.author}</span>{/if}
  </div>
  {#if item.note}<div class="small muted">{item.note}</div>{/if}
  {#if notes.length}
    <WaitingNotes {notes} />
  {:else}
    {#if item.standing?.kind === 'to-read'}<div class="small standing">{STANDING_LABELS['to-read']}</div>{/if}
    <div class="actions">
      <button class="btn small" class:primary onclick={() => (app.ask = { action: 'start', ref })}>Start</button>
      {#if item.standing?.kind !== 'to-read'}
        <button class="btn small" onclick={() => (app.ask = { action: 'add', ref })}>Want</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .line {
    padding: 0.7rem 0;
    border-bottom: 1px solid var(--line);
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  .standing {
    margin-top: 0.35rem;
    color: var(--ok);
    font-weight: 600;
  }
</style>
