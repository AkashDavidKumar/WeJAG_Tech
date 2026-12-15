import SectionContainer from '@/components/common/SectionContainer';

export default function TechnologiesSection({ content }) {
  return (
    <SectionContainer
      eyebrow={content.eyebrow}
      title={content.title}
      className="bg-slate-900/30 border-y border-slate-800/60"
    >
      <div className="grid gap-6 md:grid-cols-3">
        {content.categories.map((cat) => (
          <div
            key={cat.name}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4"
          >
            <h3 className="text-lg font-semibold text-white">{cat.name}</h3>
            <div className="flex flex-wrap gap-2">
              {cat.items.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </SectionContainer>
  );
}
