import SectionContainer from '@/components/common/SectionContainer';
import Button from '@/components/common/Button';
import ContactSection from '@/components/website/ContactSection';
import CtaSection from '@/components/website/CtaSection';
import FeaturedProjectsSection from '@/components/website/FeaturedProjectsSection';
import HeroSection from '@/components/website/HeroSection';
import ServicesOverviewSection from '@/components/website/ServicesOverviewSection';
import TestimonialsSection from '@/components/website/TestimonialsSection';
import { useSiteContent } from '@/context/SiteContentContext';
import { isSafeUrl } from '@/utils/cmsValidation';
import { sanitizeHtml } from '@/utils/sanitize';
import { isSupportedBlockType } from './blockRegistry';
import { cn } from '@/utils/cn';

const PADDING_CLASSES = {
  sm: 'py-8',
  md: 'py-14',
  lg: 'py-20',
};

export default function BlockRenderer({ block, isPreview = false }) {
  const { enabledServices, publishedProjects, publishedTestimonials } = useSiteContent();

  if (!block || !isSupportedBlockType(block.type)) {
    return null;
  }

  if (!block.visible && !isPreview) {
    return null;
  }

  const { type, content = {}, styles = {}, responsive = {} } = block;
  const alignClass =
    styles.textAlign === 'center'
      ? 'text-center'
      : styles.textAlign === 'right'
        ? 'text-right'
        : 'text-left';

  const wrapperClasses = cn(
    !block.visible && isPreview && 'opacity-45 ring-1 ring-dashed ring-amber-500/60',
    responsive.hideOnMobile && 'hidden md:block',
    responsive.hideOnDesktop && 'md:hidden',
    alignClass
  );

  const inlineStyle =
    styles.backgroundColor && styles.backgroundColor !== 'transparent'
      ? { backgroundColor: styles.backgroundColor }
      : undefined;

  const renderInner = () => {
    switch (type) {
      case 'hero':
        return (
          <HeroSection
            content={{
              badge: content.badge || '',
              headline: content.headline || '',
              subheadline: content.subheadline || '',
              primaryCta: {
                label: content.primaryCtaLabel || 'Start a Project',
                path: isSafeUrl(content.primaryCtaPath) ? content.primaryCtaPath : '/contact',
              },
              secondaryCta: {
                label: content.secondaryCtaLabel || 'Explore Services',
                path: isSafeUrl(content.secondaryCtaPath) ? content.secondaryCtaPath : '/services',
              },
            }}
          />
        );

      case 'about':
        return (
          <SectionContainer
            eyebrow={content.eyebrow}
            title={content.title}
            className={PADDING_CLASSES[styles.paddingY] || PADDING_CLASSES.md}
          >
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 text-slate-300 leading-relaxed">
              {content.body}
            </div>
          </SectionContainer>
        );

      case 'services_grid':
        return <ServicesOverviewSection services={enabledServices} />;

      case 'project_grid':
        return <FeaturedProjectsSection projects={publishedProjects} />;

      case 'statistics':
        return (
          <SectionContainer
            eyebrow={content.eyebrow}
            title={content.title}
            className={PADDING_CLASSES[styles.paddingY] || PADDING_CLASSES.md}
          >
            <div className="grid gap-6 sm:grid-cols-3">
              {(content.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-1"
                >
                  <p className="text-2xl font-bold text-sky-400">{item.value}</p>
                  <p className="text-xs uppercase tracking-wider text-slate-400">{item.label}</p>
                </div>
              ))}
            </div>
          </SectionContainer>
        );

      case 'team':
        return (
          <SectionContainer
            eyebrow={content.eyebrow}
            title={content.title}
            className={PADDING_CLASSES[styles.paddingY] || PADDING_CLASSES.md}
          >
            <div className="grid gap-6 md:grid-cols-3">
              {(content.members || []).map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-2"
                >
                  <h3 className="text-base font-semibold text-white">{m.name}</h3>
                  <p className="text-xs text-sky-400">{m.role}</p>
                  <p className="text-sm text-slate-400">{m.bio}</p>
                </div>
              ))}
            </div>
          </SectionContainer>
        );

      case 'testimonials':
        return <TestimonialsSection testimonials={publishedTestimonials} />;

      case 'faq':
        return (
          <SectionContainer
            eyebrow={content.eyebrow}
            title={content.title}
            className={PADDING_CLASSES[styles.paddingY] || PADDING_CLASSES.md}
          >
            <div className="space-y-4 max-w-3xl">
              {(content.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2"
                >
                  <h3 className="text-base font-semibold text-white">{item.question}</h3>
                  <p className="text-sm text-slate-400">{item.answer}</p>
                </div>
              ))}
            </div>
          </SectionContainer>
        );

      case 'cta':
        return (
          <CtaSection
            content={{
              title: content.title,
              description: content.description,
              buttonLabel: content.buttonLabel || 'Contact Us',
              buttonPath: isSafeUrl(content.buttonPath) ? content.buttonPath : '/contact',
            }}
          />
        );

      case 'contact':
        return <ContactSection />;

      case 'rich_text':
        return (
          <SectionContainer
            title={content.title}
            className={PADDING_CLASSES[styles.paddingY] || PADDING_CLASSES.md}
          >
            <div
              className="prose prose-invert max-w-3xl text-slate-300"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.html || '') }}
            />
          </SectionContainer>
        );

      case 'image_gallery':
        return (
          <SectionContainer
            title={content.title}
            className={PADDING_CLASSES[styles.paddingY] || PADDING_CLASSES.md}
          >
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {(content.images || []).map((img, idx) => (
                <figure
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 space-y-2"
                >
                  <img
                    src={isSafeUrl(img.url) ? img.url : '/logo.svg'}
                    alt={img.alt || 'Gallery image'}
                    className="h-44 w-full object-contain rounded-lg bg-slate-950"
                  />
                  {img.caption && (
                    <figcaption className="text-xs text-slate-400">{img.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          </SectionContainer>
        );

      case 'spacer':
        return <div style={{ height: content.height || '48px' }} aria-hidden="true" />;

      case 'divider':
        return (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
            <hr
              className="border-slate-800"
              style={{ borderTopWidth: content.thickness || '1px' }}
            />
          </div>
        );

      default:
        return (
          <div className="p-6 text-center text-xs text-slate-500">
            <Button size="sm" variant="ghost">
              Unsupported Block
            </Button>
          </div>
        );
    }
  };

  return (
    <div className={wrapperClasses} style={inlineStyle}>
      {renderInner()}
    </div>
  );
}
