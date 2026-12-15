import { Link } from 'react-router-dom';
import { ArrowRight, FolderGit2 } from 'lucide-react';
import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import { EmptyState } from '@/components/common/StateFeedback';
import { useSiteContent } from '@/context/SiteContentContext';

export default function PortfolioPage() {
  const { publishedProjects } = useSiteContent();

  return (
    <>
      <SeoHead
        title="Portfolio | WeJAG Technologies"
        description="Explore WeJAG Technologies showcases and web/mobile application capabilities."
        canonicalPath="/portfolio"
      />

      <SectionContainer
        eyebrow="Portfolio"
        title="Project Showcases"
        description="Demo placeholders are clearly labeled below until genuine completed client projects are published through the CMS."
      >
        {publishedProjects.length === 0 ? (
          <EmptyState
            title="No published projects yet"
            description="Projects published in the CMS will appear here."
            actionLabel="Start a Project"
            actionTo="/contact"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {publishedProjects.map((project) => (
              <Link
                key={project.id}
                to={`/portfolio/${project.slug}`}
                className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 flex flex-col justify-between hover:border-sky-500/40 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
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
                  <h2 className="text-xl font-bold text-white group-hover:text-sky-300 transition-colors">
                    {project.title}
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {project.shortDescription}
                  </p>
                  <div className="flex flex-wrap gap-2">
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
                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400">
                  <span>View case study</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </SectionContainer>
    </>
  );
}
