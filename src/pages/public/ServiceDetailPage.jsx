import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import DynamicIcon from '@/components/common/DynamicIcon';
import Button from '@/components/common/Button';
import { EmptyState } from '@/components/common/StateFeedback';
import { useSiteContent } from '@/context/SiteContentContext';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const { enabledServices } = useSiteContent();
  const service = enabledServices.find((s) => s.slug === slug);

  if (!service) {
    return (
      <SectionContainer>
        <EmptyState
          title="Service not found"
          description="This service may be unavailable or disabled in the CMS."
          actionLabel="Back to Services"
          actionTo="/services"
        />
      </SectionContainer>
    );
  }

  return (
    <>
      <SeoHead
        title={`${service.title} | WeJAG Technologies`}
        description={service.shortDescription}
        canonicalPath={`/services/${service.slug}`}
      />

      <SectionContainer>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-sky-400 mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Services
        </Link>

        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400">
              <DynamicIcon name={service.icon} className="h-7 w-7" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">{service.title}</h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {service.description}
            </p>

            {service.deliverables && service.deliverables.length > 0 && (
              <div className="pt-4 space-y-4">
                <h2 className="text-xl font-semibold text-white">Key Deliverables</h2>
                <ul className="space-y-3">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2
                        className="h-5 w-5 text-sky-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5 h-fit">
            <h2 className="text-lg font-semibold text-white">Interested in {service.title}?</h2>
            <p className="text-sm text-slate-400">
              Share your project scope with our team and we will schedule a discovery discussion.
            </p>
            <Button to={`/contact?service=${encodeURIComponent(service.title)}`} className="w-full">
              Request a Quote
            </Button>
          </aside>
        </div>
      </SectionContainer>
    </>
  );
}
