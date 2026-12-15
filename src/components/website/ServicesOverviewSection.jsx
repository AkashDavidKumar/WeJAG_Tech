import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionContainer from '@/components/common/SectionContainer';
import DynamicIcon from '@/components/common/DynamicIcon';
import Button from '@/components/common/Button';
import { EmptyState } from '@/components/common/StateFeedback';

export default function ServicesOverviewSection({ services }) {
  return (
    <SectionContainer
      eyebrow="Our Services"
      title="Core Capabilities"
      description="Focused on delivering reliable web and mobile applications, with an architecture ready for future service expansion."
      className="bg-slate-900/30 border-y border-slate-800/60"
    >
      {services.length === 0 ? (
        <EmptyState
          title="No active services"
          description="Services can be enabled and configured from the WeJAG CMS."
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <Link
                key={service.id}
                to={`/services/${service.slug}`}
                className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-6 flex flex-col justify-between hover:border-sky-500/50 hover:bg-slate-900 transition-all"
              >
                <div>
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 group-hover:bg-sky-500/20 transition-colors">
                    <DynamicIcon name={service.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-sky-300 transition-colors">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
                  <span>Learn more</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button to="/services" variant="outline">
              View All Services
            </Button>
          </div>
        </>
      )}
    </SectionContainer>
  );
}
