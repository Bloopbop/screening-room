import { tick } from 'svelte';

export type ShelfTab = 'to-read' | 'read' | 'on-hand' | 'passed';
export const SHELF_TABS: ShelfTab[] = ['to-read', 'read', 'on-hand', 'passed'];

export type Route =
  | { name: 'desk' }
  | { name: 'feed' }
  | { name: 'shelf'; tab: ShelfTab }
  | { name: 'scan' }
  | { name: 'settings' }
  | { name: 'book'; slug: string };

/** A section of the bottom bar. A book page belongs to the section it was opened from. */
export type Section = Exclude<Route['name'], 'book'>;

export function parseRoute(hash: string): Route {
  const [name, arg] = hash.replace(/^#\/?/, '').split('/');
  switch (name) {
    case 'feed':
    case 'scan':
    case 'settings':
      return { name };
    case 'shelf':
      return { name: 'shelf', tab: SHELF_TABS.includes(arg as ShelfTab) ? (arg as ShelfTab) : 'to-read' };
    case 'book':
      return arg ? { name: 'book', slug: decodeURIComponent(arg) } : { name: 'desk' };
    default:
      return { name: 'desk' };
  }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'shelf':
      return `#/shelf/${route.tab}`;
    case 'book':
      return `#/book/${encodeURIComponent(route.slug)}`;
    default:
      return `#/${route.name}`;
  }
}

/** This app's mark on a history entry: its place in the app's own history. */
const KEY = 'screeningRoomStep';

function stepOf(state: unknown): number | undefined {
  const step = (state as Record<string, unknown> | null)?.[KEY];
  return typeof step === 'number' ? step : undefined;
}

class Router {
  route = $state<Route>(typeof location === 'undefined' ? { name: 'desk' } : parseRoute(location.hash));
  /** The last section shown, so a book page keeps the bar on the section it came from. */
  from = $state<Section | null>(null);
  /** Whether the page before this one is in the app, so Back can return to it without leaving. */
  canGoBack = $state(false);
  /** Bumped on each page change after the first, for moving focus to the new page. */
  changes = $state(0);

  private step = 0;
  private readonly scrolls = new Map<number, number>();

  constructor() {
    if (typeof window === 'undefined') return;
    if (this.route.name !== 'book') this.from = this.route.name;
    // Scroll is put back by hand, after the page for that entry has been drawn.
    history.scrollRestoration = 'manual';
    this.step = stepOf(history.state) ?? 0;
    this.mark(this.step);
    this.canGoBack = this.step > 0;

    window.addEventListener('hashchange', () => {
      this.scrolls.set(this.step, window.scrollY);
      const known = stepOf(history.state);
      // An entry without our mark is new (a link was followed); a marked one was returned to.
      this.step = known ?? this.step + 1;
      if (known === undefined) this.mark(this.step);
      this.canGoBack = this.step > 0;
      this.route = parseRoute(location.hash);
      if (this.route.name !== 'book') this.from = this.route.name;
      this.changes++;
      const y = known === undefined ? 0 : (this.scrolls.get(this.step) ?? 0);
      void tick().then(() => window.scrollTo(0, y));
    });
  }

  private mark(step: number) {
    history.replaceState({ ...(history.state ?? {}), [KEY]: step }, '');
  }

  go(route: Route) {
    location.hash = href(route);
  }

  /** Back to the page before, when it's in the app; otherwise to the given page. */
  back(fallback: Route) {
    if (this.canGoBack) history.back();
    else this.go(fallback);
  }
}

export const router = new Router();
