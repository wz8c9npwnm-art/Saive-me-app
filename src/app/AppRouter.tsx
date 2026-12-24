import { useCallback, useEffect, useState } from 'react';
import { normalizeRoute, type AppRoute } from './routes';
import { PublicLayout } from '../components/public/PublicLayout';
import { HomePage } from '../pages/public/HomePage';
import { AboutPage } from '../pages/public/AboutPage';
import { HowItWorksPage } from '../pages/public/HowItWorksPage';
import { CampusesPage } from '../pages/public/CampusesPage';
import { ContactPage } from '../pages/public/ContactPage';
import { PrivacyTermsPage } from '../pages/public/PrivacyTermsPage';

export function AppRouter() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? normalizeRoute(window.location.pathname) : '/'
  );

  useEffect(() => {
    // Ensure concealed or legacy URLs land cleanly on the homepage path.
    if (typeof window !== 'undefined') {
      const normalized = normalizeRoute(window.location.pathname);
      if (window.location.pathname !== normalized) {
        window.history.replaceState({}, '', normalized);
      }
    }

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

  return (
    <PublicLayout currentRoute={route} onNavigate={navigate}>
      {route === '/' && <HomePage onNavigate={navigate} />}
      {route === '/about' && <AboutPage onNavigate={navigate} />}
      {route === '/how-it-works' && <HowItWorksPage onNavigate={navigate} />}
      {(route === '/universities' || route === '/campuses') && (
        <CampusesPage onNavigate={navigate} />
      )}
      {route === '/contact' && <ContactPage onNavigate={navigate} />}
      {route === '/privacy-terms' && <PrivacyTermsPage onNavigate={navigate} />}
    </PublicLayout>
  );
}
