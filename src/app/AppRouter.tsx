import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  Plug,
  Route,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  isAdminRoute,
  isStudentRoute,
  normalizeRoute,
  type AppRoute,
} from './routes';
import { useAuth } from '../contexts/AuthContext';
import { ADMIN_PORTAL_ROLES } from '../types/domain';
import { PublicLayout } from '../components/public/PublicLayout';
import {
  PortalShell,
  type MobileTabItem,
  type PortalNavItem,
} from '../components/shared/PortalShell';
import { Button } from '../components/shared/Button';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

// Public Website Pages
import { HomePage } from '../pages/public/HomePage';
import { PlatformPage } from '../pages/public/PlatformPage';
import { FeaturesPage } from '../pages/public/FeaturesPage';
import { HowItWorksPage } from '../pages/public/HowItWorksPage';
import { CampusesPage } from '../pages/public/CampusesPage';
import { ContactPage } from '../pages/public/ContactPage';
import { AboutPage } from '../pages/public/AboutPage';

// Auth & Policy Pages
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { PrivacyTermsPage } from '../pages/auth/PrivacyTermsPage';

// Student Portal Pages
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { StudentEmergencyPage } from '../pages/student/StudentEmergencyPage';
import { StudentJourneyPage } from '../pages/student/StudentJourneyPage';
import { StudentLocationPage } from '../pages/student/StudentLocationPage';
import { StudentContactsPage } from '../pages/student/StudentContactsPage';
import { StudentAriaPage } from '../pages/student/StudentAriaPage';
import { StudentNotificationsPage } from '../pages/student/StudentNotificationsPage';
import { StudentSettingsPage } from '../pages/student/StudentSettingsPage';

// Admin Portal Pages
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminMonitoringPage } from '../pages/admin/AdminMonitoringPage';
import { AdminIncidentsPage } from '../pages/admin/AdminIncidentsPage';
import { AdminMapPage } from '../pages/admin/AdminMapPage';
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage';
import { AdminCampusesPage } from '../pages/admin/AdminCampusesPage';
import { AdminResourcesPage } from '../pages/admin/AdminResourcesPage';
import { AdminNotificationsPage } from '../pages/admin/AdminNotificationsPage';
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage';
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminAriaPage } from '../pages/admin/AdminAriaPage';
import { AdminIntegrationsPage } from '../pages/admin/AdminIntegrationsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

const STUDENT_ITEMS: ReadonlyArray<PortalNavItem> = [
  { label: 'Overview', path: '/student', group: 'Safety', icon: LayoutDashboard },
  {
    label: 'Emergency SOS',
    path: '/student/emergency',
    group: 'Safety',
    icon: ShieldAlert,
    accent: 'emergency',
  },
  { label: 'Safe Journey', path: '/student/journey', group: 'Safety', icon: Route },
  { label: 'Location Sharing', path: '/student/location', group: 'Safety', icon: MapPin },
  { label: 'Trusted Contacts', path: '/student/contacts', group: 'Safety', icon: Users },
  { label: 'ARIA Assistant', path: '/student/aria', group: 'Guidance', icon: Sparkles },
  { label: 'Notifications', path: '/student/notifications', group: 'Account', icon: Bell },
  { label: 'Settings', path: '/student/settings', group: 'Account', icon: Settings },
];

const STUDENT_MOBILE_TABS: ReadonlyArray<MobileTabItem> = [
  { label: 'Home', path: '/student', icon: LayoutDashboard },
  { label: 'SOS', path: '/student/emergency', icon: ShieldAlert, accent: 'emergency' },
  { label: 'Journey', path: '/student/journey', icon: Route },
  { label: 'ARIA', path: '/student/aria', icon: Sparkles },
];

const ALL_ADMIN_ITEMS: ReadonlyArray<PortalNavItem> = [
  { label: 'Overview', path: '/admin', group: 'Operations', icon: LayoutDashboard },
  {
    label: 'Active Monitoring',
    path: '/admin/monitoring',
    group: 'Operations',
    icon: Activity,
    accent: 'emergency',
  },
  { label: 'Incident Queue', path: '/admin/incidents', group: 'Operations', icon: Bell },
  { label: 'Location Map', path: '/admin/map', group: 'Operations', icon: MapPin },
  { label: 'Students', path: '/admin/students', group: 'Management', icon: Users },
  { label: 'Universities', path: '/admin/universities', group: 'Management', icon: Building2 },
  { label: 'Safety Resources', path: '/admin/resources', group: 'Management', icon: BookOpen },
  { label: 'Delivery Records', path: '/admin/notifications', group: 'Oversight', icon: Send },
  { label: 'Analytics & Reports', path: '/admin/analytics', group: 'Oversight', icon: BarChart3 },
  { label: 'Audit Logs', path: '/admin/audit-logs', group: 'Oversight', icon: ClipboardList },
  { label: 'Roles & Access', path: '/admin/users', group: 'System', icon: ShieldCheck },
  { label: 'ARIA Policies', path: '/admin/aria', group: 'System', icon: Sparkles },
  { label: 'Integrations', path: '/admin/integrations', group: 'System', icon: Plug },
  { label: 'Profile & Settings', path: '/admin/settings', group: 'System', icon: Settings },
];

const RESPONDER_ALLOWED_PATHS = new Set<AppRoute>([
  '/admin',
  '/admin/monitoring',
  '/admin/incidents',
  '/admin/map',
  '/admin/resources',
  '/admin/settings',
]);

const BREADCRUMBS: Record<AppRoute, string> = {
  '/': 'Home',
  '/about': 'About',
  '/how-it-works': 'How It Works',
  '/features': 'Features',
  '/universities': 'Universities',
  '/campuses': 'Universities',
  '/contact': 'Contact',
  '/platform': 'Platform',
  '/privacy-terms': 'Privacy & Terms',
  '/login': 'Login',
  '/register': 'Student Registration',
  '/forgot-password': 'Password Recovery',
  '/reset-password': 'Reset Password',
  '/auth': 'Login',
  '/student': 'Overview',
  '/student/emergency': 'Emergency SOS',
  '/student/journey': 'Safe Journey',
  '/student/location': 'Location Sharing',
  '/student/contacts': 'Trusted Contacts',
  '/student/aria': 'ARIA Assistant',
  '/student/notifications': 'Notifications',
  '/student/settings': 'Settings',
  '/admin': 'Overview',
  '/admin/monitoring': 'Active Monitoring',
  '/admin/incidents': 'Incident Queue',
  '/admin/map': 'Emergency Location Map',
  '/admin/students': 'Students',
  '/admin/universities': 'Universities',
  '/admin/campuses': 'Universities',
  '/admin/resources': 'Safety Resources',
  '/admin/notifications': 'Delivery Records',
  '/admin/analytics': 'Analytics & Reports',
  '/admin/audit-logs': 'Audit Logs',
  '/admin/users': 'Roles & Access',
  '/admin/aria': 'ARIA Policies',
  '/admin/integrations': 'Integrations',
  '/admin/settings': 'Profile & Settings',
};

export function AppRouter() {
  const { isPasswordRecovery, role } = useAuth();
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? normalizeRoute(window.location.pathname) : '/'
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined' && window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (isPasswordRecovery && route !== '/reset-password') {
      navigate('/reset-password');
    }
  }, [isPasswordRecovery, route, navigate]);

  const adminNavItems = useMemo(() => {
    if (role === 'responder') {
      return ALL_ADMIN_ITEMS.filter((item) => RESPONDER_ALLOWED_PATHS.has(item.path));
    }
    return ALL_ADMIN_ITEMS;
  }, [role]);

  if (isStudentRoute(route)) {
    return (
      <ProtectedRoute
        allowedRoles={['student', ...ADMIN_PORTAL_ROLES]}
        portalLabel="Student Portal"
        onNavigate={navigate}
      >
        <PortalShell
          portalName="Student Portal"
          breadcrumb={BREADCRUMBS[route]}
          currentRoute={route}
          navItems={STUDENT_ITEMS}
          mobileTabs={STUDENT_MOBILE_TABS}
          onNavigate={navigate}
          primaryAction={
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Open Notification Centre"
                onClick={() => navigate('/student/notifications')}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  route === '/student/notifications'
                    ? 'border-[#185ADB] bg-[#EAF2FF] text-[#185ADB]'
                    : 'border-[#E2E8F0] bg-white text-[#4B5B73] hover:bg-[#F7F9FC] hover:text-[#17233A]'
                }`}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </button>
              {route !== '/student/emergency' && (
                <Button
                  size="sm"
                  variant="emergency"
                  onClick={() => navigate('/student/emergency')}
                >
                  SOS
                </Button>
              )}
            </div>
          }
        >
          {route === '/student' && <StudentDashboardPage onNavigate={navigate} />}
          {route === '/student/emergency' && <StudentEmergencyPage />}
          {route === '/student/journey' && (
            <StudentJourneyPage onNavigate={navigate} />
          )}
          {route === '/student/location' && <StudentLocationPage />}
          {route === '/student/contacts' && <StudentContactsPage />}
          {route === '/student/aria' && <StudentAriaPage onNavigate={navigate} />}
          {route === '/student/notifications' && (
            <StudentNotificationsPage onNavigate={navigate} />
          )}
          {route === '/student/settings' && <StudentSettingsPage />}
        </PortalShell>
      </ProtectedRoute>
    );
  }

  if (isAdminRoute(route)) {
    return (
      <ProtectedRoute
        allowedRoles={ADMIN_PORTAL_ROLES}
        portalLabel="Administration Portal"
        onNavigate={navigate}
      >
        <PortalShell
          portalName="Admin Portal"
          breadcrumb={BREADCRUMBS[route]}
          currentRoute={route}
          navItems={adminNavItems}
          onNavigate={navigate}
          primaryAction={
            route !== '/admin/monitoring' ? (
              <Button
                size="sm"
                variant="emergency"
                onClick={() => navigate('/admin/monitoring')}
              >
                Active Alerts
              </Button>
            ) : undefined
          }
        >
          {route === '/admin' && <AdminOverviewPage onNavigate={navigate} />}
          {route === '/admin/monitoring' && (
            <AdminMonitoringPage onNavigate={navigate} />
          )}
          {route === '/admin/incidents' && <AdminIncidentsPage />}
          {route === '/admin/map' && <AdminMapPage />}
          {route === '/admin/students' && <AdminStudentsPage />}
          {(route === '/admin/universities' || route === '/admin/campuses') && (
            <AdminCampusesPage />
          )}
          {route === '/admin/resources' && <AdminResourcesPage />}
          {route === '/admin/notifications' && <AdminNotificationsPage />}
          {route === '/admin/analytics' && <AdminAnalyticsPage />}
          {route === '/admin/audit-logs' && <AdminAuditLogsPage />}
          {route === '/admin/users' && <AdminUsersPage />}
          {route === '/admin/aria' && <AdminAriaPage />}
          {route === '/admin/integrations' && <AdminIntegrationsPage />}
          {route === '/admin/settings' && (
            <AdminSettingsPage onNavigate={navigate} />
          )}
        </PortalShell>
      </ProtectedRoute>
    );
  }

  return (
    <PublicLayout currentRoute={route} onNavigate={navigate}>
      {route === '/' && <HomePage onNavigate={navigate} />}
      {route === '/about' && <AboutPage onNavigate={navigate} />}
      {route === '/how-it-works' && <HowItWorksPage onNavigate={navigate} />}
      {route === '/features' && <FeaturesPage onNavigate={navigate} />}
      {(route === '/universities' || route === '/campuses') && <CampusesPage />}
      {route === '/contact' && <ContactPage onNavigate={navigate} />}
      {route === '/platform' && <PlatformPage onNavigate={navigate} />}
      {route === '/privacy-terms' && <PrivacyTermsPage onNavigate={navigate} />}
      {(route === '/login' || route === '/auth') && (
        <LoginPage onNavigate={navigate} />
      )}
      {route === '/register' && <RegisterPage onNavigate={navigate} />}
      {route === '/forgot-password' && (
        <ForgotPasswordPage onNavigate={navigate} />
      )}
      {route === '/reset-password' && (
        <ResetPasswordPage onNavigate={navigate} />
      )}
    </PublicLayout>
  );
}
