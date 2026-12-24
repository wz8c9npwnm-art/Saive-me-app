import { useState, type ReactNode } from 'react';
import { Menu, X, ArrowLeft, LogOut, type LucideIcon } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../types/domain';
import { BrandMark } from './BrandMark';

export interface PortalNavItem {
  label: string;
  path: AppRoute;
  group: string;
  icon: LucideIcon;
  accent?: 'emergency';
}

export interface MobileTabItem {
  label: string;
  path: AppRoute;
  icon: LucideIcon;
  accent?: 'emergency';
}

interface PortalShellProps {
  portalName: 'Student Portal' | 'Admin Portal';
  breadcrumb: string;
  currentRoute: AppRoute;
  navItems: ReadonlyArray<PortalNavItem>;
  mobileTabs?: ReadonlyArray<MobileTabItem>;
  onNavigate: (route: AppRoute) => void;
  primaryAction?: ReactNode;
  children: ReactNode;
}

/**
 * Shared responsive application shell for both the Student Portal and Administration Portal.
 * Provides a persistent desktop sidebar, contextual breadcrumb top bar, slide-over drawer,
 * and optional compact mobile bottom navigation bar (<= 64px height).
 */
export function PortalShell({
  portalName,
  breadcrumb,
  currentRoute,
  navItems,
  mobileTabs,
  onNavigate,
  primaryAction,
  children,
}: PortalShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, profile, role, signOut } = useAuth();

  const grouped = navItems.reduce<Record<string, PortalNavItem[]>>((acc, item) => {
    if (!acc[item.group]) {
      acc[item.group] = [];
    }
    acc[item.group].push(item);
    return acc;
  }, {});

  const handleSelect = (route: AppRoute) => {
    setSidebarOpen(false);
    onNavigate(route);
  };

  const handleSignOut = async () => {
    setSidebarOpen(false);
    await signOut();
    onNavigate('/login');
  };

  const oppositePortalRoute: AppRoute =
    portalName === 'Student Portal' ? '/admin' : '/student';
  const oppositePortalLabel =
    portalName === 'Student Portal' ? 'Admin Portal' : 'Student Portal';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('/');
          }}
          className="whitespace-nowrap shrink-0"
          aria-label="Back to sAIve me public website"
        >
          <BrandMark size="md" />
        </a>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5B73] hover:bg-[#F1F5F9] lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="border-b border-[#E2E8F0] px-5 py-3">
        <p className="text-xs font-medium text-[#64748B]">
          {role ? ROLE_LABELS[role] : 'Unauthenticated Preview'}
        </p>
        <p className="truncate text-sm font-semibold text-[#17233A]">
          {profile?.fullName || user?.email || portalName}
        </p>
      </div>

      <nav
        aria-label={`${portalName} navigation`}
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {Object.entries(grouped).map(([group, items]) => (
          <div key={group}>
            <p className="px-3 text-xs font-medium text-[#64748B]">{group}</p>
            <ul className="mt-2 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = currentRoute === item.path;
                const isEmergency = item.accent === 'emergency';

                return (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelect(item.path);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[40px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? isEmergency
                            ? 'bg-[#FFF5F5] text-[#C92A35]'
                            : 'bg-[#EAF2FF] text-[#185ADB]'
                          : isEmergency
                            ? 'text-[#C92A35] hover:bg-[#FFF5F5]'
                            : 'text-[#4B5B73] hover:bg-[#F7F9FC] hover:text-[#17233A]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E2E8F0] p-3 space-y-1">
        {user ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full min-h-[38px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#C92A35] hover:bg-[#FFF5F5] transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleSelect(oppositePortalRoute)}
            className="flex w-full min-h-[38px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#4B5B73] hover:bg-[#F7F9FC] hover:text-[#17233A] transition-colors"
          >
            <span>Switch to {oppositePortalLabel}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => handleSelect('/')}
          className="flex w-full min-h-[38px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#4B5B73] hover:bg-[#F7F9FC] hover:text-[#17233A] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Public Website</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F9FC] text-[#17233A]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-[#E2E8F0] lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17233A]/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] border-r border-[#E2E8F0]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#17233A] hover:bg-[#F1F5F9] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-[#64748B] sm:inline whitespace-nowrap shrink-0">
                {portalName}
              </span>
              <span className="hidden text-[#CBD5E1] sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-[#17233A]">
                {breadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {primaryAction}
          </div>
        </header>

        <main
          className={`mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-8 ${
            mobileTabs && mobileTabs.length > 0 ? 'pb-24 lg:pb-8' : ''
          }`}
        >
          {children}
        </main>

        {/* Compact Mobile Bottom Navigation Bar */}
        {mobileTabs && mobileTabs.length > 0 && (
          <nav
            aria-label="Mobile quick navigation"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white lg:hidden"
          >
            <div className="grid grid-cols-5">
              {mobileTabs.map((tab) => {
                const Icon = tab.icon;
                const active = currentRoute === tab.path;
                const isEmergency = tab.accent === 'emergency';

                return (
                  <button
                    key={tab.path}
                    type="button"
                    onClick={() => handleSelect(tab.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
                      active
                        ? isEmergency
                          ? 'text-[#E53945]'
                          : 'text-[#185ADB]'
                        : isEmergency
                          ? 'text-[#C92A35]'
                          : 'text-[#4B5B73]'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span className="truncate max-w-full">{tab.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium text-[#4B5B73]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span>More</span>
              </button>
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
