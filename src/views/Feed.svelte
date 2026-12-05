<script lang="ts">
  import Cover from '../components/Cover.svelte';
  import WaitingNotes from '../components/WaitingNotes.svelte';
  import { shortDate } from '../lib/format';
  import { findCover } from '../lib/openlibrary';
  import { app } from '../lib/state.svelte';
  import type { FeedEntry } from '../lib/types';
  import { freshFeed, settled, STANDING_LABELS } from '../lib/views';

  const entries = $derived(app.vault?.feed ?? []);
  // Candidates stay where they are while a note about them waits, so a card doesn't jump from under
  // a finger; once the curator files it, the book is settled and moves down to "Already screened".
  const toScreen = $derived(entries.filter((e) => e.status !== 'hold' && !settled(e)));
  const held = $derived(entries.filter((e) => e.status === 'hold' && !settled(e)));
  const screened = $derived(entries.filter((e) => settled(e)));
  const fresh = $derived(freshFeed().length);

  // Covers for candidates, looked up one at a time and cached on the phone.
  let covers = $state<Record<string, string>>({});
  const tried = new Set<string>();
  $effect(() => {
    const list = entries;
    let cancelled = false;
    void (async () => {
      for (const entry of list) {
        if (cancelled) return;
        if (tried.has(entry.slug)) continue;
        tried.add(entry.slug);
        try {
          covers[entry.slug] = await findCover(entry.title, entry.author);
        } catch {
          tried.delete(entry.slug);
          return; // Offline or refused: leave the spines.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  });

  function ref(entry: FeedEntry) {
    return { title: entry.title, author: entry.author, slug: entry.slug };
  }

  function coverFor(entry: FeedEntry): string {
    const standing = settled(entry);
    if (standing && 'book' in standing && standing.book.coverUrl) return standing.book.coverUrl;
    return covers[entry.slug] ?? '';
  }
</script>

{#snippet candidate(entry: FeedEntry)}
  {@const notes = app.waitingFor(ref(entry))}
  {@const standing = settled(entry)}
  {@const done = !!standing && !notes.length}
  <article class="candidate" class:done data-testid="candidate">
    <div class="top">
      <Cover url={coverFor(entry)} title={entry.title} size={done ? 's' : 'm'} />
      <div class="text">
        <h3>{entry.title}</h3>
        <div class="muted">{entry.author}{#if entry.year}{' '}· {entry.year}{/if}</div>
        {#if entry.source && !done}<div class="small muted source">{entry.source}</div>{/if}
        {#if done && standing}
          <p class="small standing" class:out={standing.kind === 'dismissed'}>
            {STANDING_LABELS[standing.kind]}{#if standing.kind === 'dismissed' && standing.dismissal.date}{' '}on {shortDate(standing.dismissal.date)}{/if}
          </p>
        {/if}
      </div>
    </div>
    {#if !done}
      {#if entry.pitch}<p class="pitch">{entry.pitch}</p>{/if}
      {#each entry.extra as line, i (i)}<p class="small muted">{line}</p>{/each}
      {#if entry.tags.length}
        <div class="tags">{#each entry.tags as tag, i (tag + i)}<span class="tag">{tag}</span>{/each}</div>
      {/if}
      {#if notes.length}
        <WaitingNotes {notes} />
      {:else}
        <div class="actions">
          <button class="btn primary" onclick={() => app.act('watch', ref(entry))}>Read</button>
          {#if entry.status !== 'hold'}<button class="btn" onclick={() => app.act('hold', ref(entry))}>Hold</button>{/if}
          <button class="btn quiet" onclick={() => (app.ask = { action: 'pass', ref: ref(entry) })}>Pass</button>
        </div>
      {/if}
    {/if}
  </article>
{/snippet}

<div class="section"><h2>The feed</h2></div>
{#if !entries.length}
  <p class="empty">The feed is empty. Ask the curator to scout.</p>
{:else}
  {#if fresh}
    <p class="small muted">Read adds a book to your list, Hold keeps it for the next screening, Pass drops it for good.</p>
  {:else}
    <p class="empty" data-testid="all-screened">Nothing new to screen. Ask the curator to scout again.</p>
  {/if}
  {#each toScreen as entry, i (entry.slug + i)}{@render candidate(entry)}{/each}
  {#if held.length}
    <div class="section"><h2>Held</h2></div>
    {#each held as entry, i (entry.slug + i)}{@render candidate(entry)}{/each}
  {/if}
  {#if screened.length}
    <div class="section"><h2>Already screened</h2></div>
    {#each screened as entry, i (entry.slug + i)}{@render candidate(entry)}{/each}
  {/if}
{/if}

<style>
  .candidate {
    padding: 1rem 0;
    border-bottom: 1px solid var(--line);
  }
  .top {
    display: flex;
    gap: 0.85rem;
  }
  .text {
    min-width: 0;
  }
  .source {
    margin-top: 0.25rem;
  }
  .pitch {
    font-family: var(--serif);
    font-size: 1.02rem;
    margin-top: 0.7rem;
  }
  .done {
    padding: 0.7rem 0;
  }
  .done h3 {
    font-size: 1rem;
  }
  .standing {
    margin-top: 0.3rem;
    color: var(--ok);
    font-weight: 600;
  }
  /* Passed is a decision, not a success: plain words, no green. */
  .standing.out {
    color: var(--muted);
  }
</style>
