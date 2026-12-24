export type AppRoute =
  | '/'
  | '/about'
  | '/how-it-works'
  | '/universities'
  | '/campuses'
  | '/contact'
  | '/privacy-terms';

export const PUBLIC_NAV_LINKS: ReadonlyArray<{ label: string; path: AppRoute }> = [
  { label: 'About', path: '/about' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Universities', path: '/universities' },
  { label: 'Privacy', path: '/privacy-terms' },
];

const VALID_ROUTES = new Set<string>([
  '/',
  '/about',
  '/how-it-works',
  '/universities',
  '/campuses',
  '/contact',
  '/privacy-terms',
]);

export function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return VALID_ROUTES.has(cleaned) ? (cleaned as AppRoute) : '/';
}
