import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import Button from '@/components/common/Button';

export default function HeroSection({ content }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 bg-slate-950 py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8">
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"
      />
      <div className="relative mx-auto max-w-5xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{content.badge}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
            {content.headline}
          </h1>

          <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed">
            {content.subheadline}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button to={content.primaryCta.path} size="lg" className="w-full sm:w-auto">
              {content.primaryCta.label}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              to={content.secondaryCta.path}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              {content.secondaryCta.label}
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
