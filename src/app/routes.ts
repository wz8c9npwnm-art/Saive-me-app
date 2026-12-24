export type AppRoute =
  // Public Website
  | '/'
  | '/about'
  | '/how-it-works'
  | '/features'
  | '/universities'
  | '/campuses'
  | '/contact'
  | '/platform'
  | '/privacy-terms'
  // Authentication & Registration
  | '/login'
  | '/register'
  | '/forgot-password'
  | '/reset-password'
  | '/auth'
  // Student Portal (Protected: student)
  | '/student'
  | '/student/emergency'
  | '/student/journey'
  | '/student/location'
  | '/student/contacts'
  | '/student/aria'
  | '/student/notifications'
  | '/student/settings'
  // Administration Portal (Protected: responder, campus_admin, super_admin)
  | '/admin'
  | '/admin/monitoring'
  | '/admin/incidents'
  | '/admin/map'
  | '/admin/students'
  | '/admin/universities'
  | '/admin/campuses'
  | '/admin/resources'
  | '/admin/notifications'
  | '/admin/analytics'
  | '/admin/audit-logs'
  | '/admin/users'
  | '/admin/aria'
  | '/admin/integrations'
  | '/admin/settings';

export interface RouteMeta {
  path: AppRoute;
  title: string;
  section: 'public' | 'auth' | 'student' | 'admin';
}

export const PUBLIC_NAV_LINKS: ReadonlyArray<{ label: string; path: AppRoute }> = [
  { label: 'About', path: '/about' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Features', path: '/features' },
  { label: 'Universities', path: '/universities' },
  { label: 'Contact', path: '/contact' },
];

export const STUDENT_NAV_LINKS: ReadonlyArray<{
  label: string;
  path: AppRoute;
  group: 'Safety' | 'Guidance' | 'Account';
}> = [
  { label: 'Overview', path: '/student', group: 'Safety' },
  { label: 'Emergency SOS', path: '/student/emergency', group: 'Safety' },
  { label: 'Safe Journey', path: '/student/journey', group: 'Safety' },
  { label: 'Location Sharing', path: '/student/location', group: 'Safety' },
  { label: 'Trusted Contacts', path: '/student/contacts', group: 'Safety' },
  { label: 'ARIA Assistant', path: '/student/aria', group: 'Guidance' },
  { label: 'Notifications', path: '/student/notifications', group: 'Account' },
  { label: 'Settings', path: '/student/settings', group: 'Account' },
];

export function isStudentRoute(route: AppRoute): boolean {
  return route === '/student' || route.startsWith('/student/');
}

export function isAdminRoute(route: AppRoute): boolean {
  return route === '/admin' || route.startsWith('/admin/');
}

const VALID_ROUTES = new Set<string>([
  '/',
  '/about',
  '/how-it-works',
  '/features',
  '/universities',
  '/campuses',
  '/contact',
  '/platform',
  '/privacy-terms',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/auth',
  '/student',
  '/student/emergency',
  '/student/journey',
  '/student/location',
  '/student/contacts',
  '/student/aria',
  '/student/notifications',
  '/student/settings',
  '/admin',
  '/admin/monitoring',
  '/admin/incidents',
  '/admin/map',
  '/admin/students',
  '/admin/universities',
  '/admin/campuses',
  '/admin/resources',
  '/admin/notifications',
  '/admin/analytics',
  '/admin/audit-logs',
  '/admin/users',
  '/admin/aria',
  '/admin/integrations',
  '/admin/settings',
]);

export function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return VALID_ROUTES.has(cleaned) ? (cleaned as AppRoute) : '/';
}
