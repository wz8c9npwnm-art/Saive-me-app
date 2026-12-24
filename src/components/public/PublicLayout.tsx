import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { PUBLIC_NAV_LINKS, type AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import { ADMIN_PORTAL_ROLES } from '../../types/domain';
import { BrandMark } from '../shared/BrandMark';
import { Button } from '../shared/Button';

interface PublicLayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: ReactNode;
}

/**
 * Public website shell enforcing the 3-zone Top Bar Contract:
 * [Brand wordmark] — [5 single-line nav links] — [1 primary CTA]
 */
export function PublicLayout({
  currentRoute,
  onNavigate,
  children,
}: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, role } = useAuth();

  const portalTarget: AppRoute =
    role && ADMIN_PORTAL_ROLES.includes(role) ? '/admin' : '/student';

  const handleNav = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const isNavActive = (path: AppRoute) => {
    if (path === '/universities' && currentRoute === '/campuses') {
      return true;
    }
    return currentRoute === path;
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#17233A]">
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="whitespace-nowrap shrink-0"
            aria-label="sAIve me home"
          >
            <BrandMark size="md" />
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {PUBLIC_NAV_LINKS.map((item) => {
              const active = isNavActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#185ADB]'
                      : 'text-[#4B5B73] hover:text-[#17233A]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#185ADB]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:block">
              {user ? (
                <Button size="sm" onClick={() => handleNav(portalTarget)}>
                  Open Portal
                </Button>
              ) : (
                <Button size="sm" onClick={() => handleNav('/register')}>
                  Register
                </Button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#17233A] hover:bg-[#F1F5F9] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 pb-5 pt-3 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {PUBLIC_NAV_LINKS.map((item) => {
                const active = isNavActive(item.path);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.path);
                    }}
                    className={`rounded-lg px-3 py-2.5 text-[15px] font-medium ${
                      active
                        ? 'bg-[#EAF2FF] text-[#185ADB]'
                        : 'text-[#17233A] hover:bg-[#F7F9FC]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="mt-3 flex flex-col gap-2 border-t border-[#E2E8F0] pt-3">
                {user ? (
                  <Button className="w-full" onClick={() => handleNav(portalTarget)}>
                    Open Portal
                  </Button>
                ) : (
                  <>
                    <Button className="w-full" onClick={() => handleNav('/register')}>
                      Student Registration
                    </Button>
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => handleNav('/login')}
                    >
                      Login
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E2E8F0] bg-[#17233A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <BrandMark inverted size="lg" />
              <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                A personal safety platform combining emergency assistance, trusted location sharing, and AI guidance for students in Nigerian tertiary institutions.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Website</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </a>
                </li>
                {PUBLIC_NAV_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.path);
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Access &amp; Previews</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
                <li>
                  <a
                    href="/login"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/login');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Login
                  </a>
                </li>
                <li>
                  <a
                    href="/register"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/register');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Student Registration
                  </a>
                </li>
                <li>
                  <a
                    href="/platform"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/platform');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Platform Architecture
                  </a>
                </li>
                <li>
                  <a
                    href="/student"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/student');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Student Portal Structure
                  </a>
                </li>
                <li>
                  <a
                    href="/admin"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/admin');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Administration Portal Structure
                  </a>
                </li>
                <li>
                  <a
                    href="/privacy-terms"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/privacy-terms');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Privacy &amp; Terms
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Emergency Reminder</h3>
              <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                This foundational build is not yet connected to live emergency services. In an active emergency in Nigeria, call{' '}
                <span className="font-mono font-medium text-white tabular-nums">112</span> or contact your campus security unit directly.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} sAIve me. Personal safety technology platform.</p>
            <p>Prepared for Supabase &amp; OpenAI integration</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
