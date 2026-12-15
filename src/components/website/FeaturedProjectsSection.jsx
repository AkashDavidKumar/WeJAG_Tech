import { Link } from 'react-router-dom';
import { ArrowRight, FolderGit2 } from 'lucide-react';
import SectionContainer from '@/components/common/SectionContainer';
import Button from '@/components/common/Button';
import { EmptyState } from '@/components/common/StateFeedback';

export default function FeaturedProjectsSection({ projects }) {
  return (
    <SectionContainer
      eyebrow="Portfolio"
      title="Featured Showcases"
      description="Demo showcase placeholders are clearly marked until genuine completed projects are published via the CMS."
    >
      {projects.length === 0 ? (
        <EmptyState
          title="No projects published yet"
          description="Published portfolio projects will appear here."
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/portfolio/${project.slug}`}
                className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col justify-between hover:border-sky-500/50 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
                      <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                      {project.category}
                    </span>
                    {project.isDemo && (
                      <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                        Demo Showcase
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-semibold text-white group-hover:text-sky-300 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {project.shortDescription}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
                  <span>View details</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button to="/portfolio" variant="outline">
              Explore Portfolio
            </Button>
          </div>
        </>
      )}
    </SectionContainer>
  );
}
