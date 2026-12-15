import { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '@/config/defaultContent';
import { useTheme } from '@/context/ThemeContext';
import { getSiteSettings } from '@/services/firebase/cmsService';
import { isFirebaseConfigured } from '@/services/firebase/config';

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const { setTheme } = useTheme();
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [homeSections, setHomeSections] = useState(DEFAULT_HOME_SECTIONS);
  const [aboutContent, setAboutContent] = useState(DEFAULT_ABOUT_CONTENT);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [loading] = useState(false);
  const [error] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let active = true;
    getSiteSettings()
      .then((remote) => {
        if (!active || !remote) return;
        if (remote.navigation) {
          setSiteSettings((prev) => ({
            ...prev,
            navigation: {
              headerLinks: remote.navigation.headerLinks || prev.navigation.headerLinks,
              footerLinks: remote.navigation.footerLinks || prev.navigation.footerLinks,
            },
          }));
        }
        if (remote.theme) {
          setTheme(remote.theme);
        }
      })
      .catch(() => {
        // Safe fallback to default content/theme when Firestore settings are not yet initialized
      });
    return () => {
      active = false;
    };
  }, [setTheme]);

  const enabledServices = services
    .filter((s) => s.enabled)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const publishedProjects = projects.filter((p) => p.status === 'published');
  const publishedTestimonials = testimonials.filter((t) => t.published);

  return (
    <SiteContentContext.Provider
      value={{
        siteSettings,
        setSiteSettings,
        homeSections,
        setHomeSections,
        aboutContent,
        setAboutContent,
        services,
        setServices,
        enabledServices,
        projects,
        setProjects,
        publishedProjects,
        testimonials,
        setTestimonials,
        publishedTestimonials,
        loading,
        error,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used within SiteContentProvider');
  }
  return ctx;
}
