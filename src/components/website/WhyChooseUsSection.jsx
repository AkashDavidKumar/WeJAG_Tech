import { CheckCircle2 } from 'lucide-react';
import SectionContainer from '@/components/common/SectionContainer';

export default function WhyChooseUsSection({ content }) {
  return (
    <SectionContainer eyebrow={content.eyebrow} title={content.title}>
      <div className="grid gap-6 sm:grid-cols-2">
        {content.items.map((item) => (
          <div
            key={item.title}
            className="flex gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6"
          >
            <div className="shrink-0 mt-0.5 text-sky-400">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </SectionContainer>
  );
}
