import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import DynamicIcon from '@/components/common/DynamicIcon';
import { EmptyState } from '@/components/common/StateFeedback';
import { useSiteContent } from '@/context/SiteContentContext';
import { cn } from '@/utils/cn';

const CATEGORY_LABELS = {
  all: 'All Services',
  web: 'Web Development',
  mobile: 'Mobile Development',
};

export default function ServicesPage() {
  const { enabledServices } = useSiteContent();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredServices =
    selectedCategory === 'all'
      ? enabledServices
      : enabledServices.filter((s) => s.category === selectedCategory);

  return (
    <>
      <SeoHead
        title="Services | WeJAG Technologies"
        description="Explore Web Development, Web Application Development, Android, and Mobile Application Development services by WeJAG Technologies."
        canonicalPath="/services"
      />

      <SectionContainer
        eyebrow="Services"
        title="What We Build"
        description="Launching with dedicated Web and Mobile Application Development services. Additional service lines are managed through our CMS."
      >
        {/* Filter tabs */}
        <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Service categories">
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selectedCategory === key}
              onClick={() => setSelectedCategory(key)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer',
                selectedCategory === key
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {filteredServices.length === 0 ? (
          <EmptyState
            title="No services in this category"
            description="Check back soon or contact us to discuss your requirements."
            actionLabel="Contact Us"
            actionTo="/contact"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 flex flex-col justify-between hover:border-sky-500/40 transition-colors"
              >
                <div>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
                    <DynamicIcon name={service.icon} className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-bold text-white">{service.title}</h2>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    to={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300"
                  >
                    <span>Explore {service.title}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionContainer>
    </>
  );
}
