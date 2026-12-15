import { Star } from 'lucide-react';
import SectionContainer from '@/components/common/SectionContainer';

export default function TestimonialsSection({ testimonials }) {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <SectionContainer eyebrow="Testimonials" title="What Clients Say">
      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4"
          >
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
              ))}
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">&ldquo;{item.review}&rdquo;</p>
            <div>
              <p className="text-sm font-semibold text-white">{item.customerName}</p>
              <p className="text-xs text-slate-400">{item.designation}</p>
            </div>
          </div>
        ))}
      </div>
    </SectionContainer>
  );
}
