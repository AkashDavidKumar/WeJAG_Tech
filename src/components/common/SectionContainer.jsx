import { cn } from '@/utils/cn';

export default function SectionContainer({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
  children,
}) {
  return (
    <section id={id} className={cn('py-16 sm:py-24 px-4 sm:px-6 lg:px-8', className)}>
      <div className="mx-auto max-w-7xl">
        {(eyebrow || title || description) && (
          <div
            className={cn(
              'mb-12 max-w-3xl space-y-3',
              align === 'center' && 'mx-auto text-center'
            )}
          >
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-base sm:text-lg text-slate-400 leading-relaxed">{description}</p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
