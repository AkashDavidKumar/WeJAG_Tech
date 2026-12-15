import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import Button from '@/components/common/Button';
import { useSiteContent } from '@/context/SiteContentContext';

export default function AboutPage() {
  const { aboutContent } = useSiteContent();

  return (
    <>
      <SeoHead
        title="About Us | WeJAG Technologies"
        description="Learn about WeJAG Technologies, our founding team, mission, vision, and engineering values."
        canonicalPath="/about"
      />

      <SectionContainer
        eyebrow="About Us"
        title={aboutContent.intro.title}
        description={aboutContent.intro.subtitle}
      >
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8 text-slate-300 leading-relaxed">
          {aboutContent.intro.body}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8 space-y-3">
            <h2 className="text-xl font-bold text-white">{aboutContent.mission.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{aboutContent.mission.body}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8 space-y-3">
            <h2 className="text-xl font-bold text-white">{aboutContent.vision.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{aboutContent.vision.body}</p>
          </div>
        </div>
      </SectionContainer>

      <SectionContainer
        eyebrow="Core Values"
        title="How We Work"
        className="bg-slate-900/30 border-y border-slate-800/60"
      >
        <div className="grid gap-6 md:grid-cols-3">
          {aboutContent.values.map((val) => (
            <div
              key={val.title}
              className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 space-y-2"
            >
              <h3 className="text-lg font-semibold text-white">{val.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{val.description}</p>
            </div>
          ))}
        </div>
      </SectionContainer>

      <SectionContainer
        eyebrow="Leadership"
        title="Founding Team"
        description="WeJAG Technologies is founded by three co-founders. Founder profiles are editable in the CMS."
      >
        <div className="grid gap-6 md:grid-cols-3">
          {aboutContent.founders.map((founder) => (
            <div
              key={founder.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-3"
            >
              <div className="h-12 w-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold">
                WJ
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">{founder.name}</h3>
                <p className="text-xs font-medium text-sky-400">{founder.role}</p>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{founder.bio}</p>
            </div>
          ))}
        </div>
      </SectionContainer>

      <SectionContainer
        eyebrow="Roadmap"
        title="Company Journey"
        className="bg-slate-900/30 border-t border-slate-800/60"
      >
        <div className="grid gap-6 md:grid-cols-2">
          {aboutContent.journey.map((step) => (
            <div
              key={step.phase}
              className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 space-y-2"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                {step.phase}
              </span>
              <h3 className="text-lg font-semibold text-white">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button to="/contact" size="lg">
            Work With Us
          </Button>
        </div>
      </SectionContainer>
    </>
  );
}
