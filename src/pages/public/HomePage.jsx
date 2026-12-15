import SeoHead from '@/components/common/SeoHead';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import ContactSection from '@/components/website/ContactSection';
import CtaSection from '@/components/website/CtaSection';
import FeaturedProjectsSection from '@/components/website/FeaturedProjectsSection';
import HeroSection from '@/components/website/HeroSection';
import IntroSection from '@/components/website/IntroSection';
import ProcessSection from '@/components/website/ProcessSection';
import ServicesOverviewSection from '@/components/website/ServicesOverviewSection';
import TechnologiesSection from '@/components/website/TechnologiesSection';
import TestimonialsSection from '@/components/website/TestimonialsSection';
import WhyChooseUsSection from '@/components/website/WhyChooseUsSection';
import { useSiteContent } from '@/context/SiteContentContext';

export default function HomePage() {
  const {
    homeSections,
    enabledServices,
    publishedProjects,
    publishedTestimonials,
    loading,
    error,
  } = useSiteContent();

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20">
        <ErrorState description={error} />
      </div>
    );
  }

  const featuredProjects = publishedProjects.filter((p) => p.featured);

  return (
    <>
      <SeoHead
        title="WeJAG Technologies | Web & Mobile Application Development"
        description="WeJAG Technologies builds scalable web platforms, web applications, and Android/mobile applications."
        canonicalPath="/"
      />
      <HeroSection content={homeSections.hero} />
      <IntroSection content={homeSections.intro} />
      <ServicesOverviewSection services={enabledServices} />
      <WhyChooseUsSection content={homeSections.whyChooseUs} />
      <TechnologiesSection content={homeSections.technologies} />
      <FeaturedProjectsSection projects={featuredProjects} />
      <ProcessSection content={homeSections.process} />
      <TestimonialsSection testimonials={publishedTestimonials} />
      <CtaSection content={homeSections.cta} />
      <ContactSection />
    </>
  );
}
