import SectionContainer from '@/components/common/SectionContainer';

export default function ProcessSection({ content }) {
  return (
    <SectionContainer
      eyebrow={content.eyebrow}
      title={content.title}
      className="bg-slate-900/30 border-y border-slate-800/60"
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {content.steps.map((item) => (
          <div
            key={item.step}
            className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 space-y-3"
          >
            <span className="inline-block text-2xl font-bold text-sky-400">{item.step}</span>
            <h3 className="text-lg font-semibold text-white">{item.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </SectionContainer>
  );
}
