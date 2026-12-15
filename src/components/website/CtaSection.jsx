import { ArrowRight } from 'lucide-react';
import Button from '@/components/common/Button';

export default function CtaSection({ content }) {
  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl rounded-3xl border border-sky-500/30 bg-slate-900/80 p-8 sm:p-12 text-center space-y-6">
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
          {content.title}
        </h2>
        <p className="mx-auto max-w-2xl text-base text-slate-300">{content.description}</p>
        <div>
          <Button to={content.buttonPath} size="lg">
            {content.buttonLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
