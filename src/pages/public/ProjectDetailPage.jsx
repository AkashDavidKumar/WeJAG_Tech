import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FolderGit2, Github } from 'lucide-react';
import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import Button from '@/components/common/Button';
import { EmptyState } from '@/components/common/StateFeedback';
import { useSiteContent } from '@/context/SiteContentContext';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { publishedProjects } = useSiteContent();
  const project = publishedProjects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <SectionContainer>
        <EmptyState
          title="Project not found"
          description="This project may not exist or is not currently published."
          actionLabel="Back to Portfolio"
          actionTo="/portfolio"
        />
      </SectionContainer>
    );
  }

  return (
    <>
      <SeoHead
        title={`${project.title} | WeJAG Technologies`}
        description={project.shortDescription}
        canonicalPath={`/portfolio/${project.slug}`}
      />

      <SectionContainer>
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-sky-400 mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>

        <div className="max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
              <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              {project.category}
            </span>
            {project.isDemo && (
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-0.5 text-xs font-medium text-amber-300">
                Demo Showcase Placeholder
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-white">{project.title}</h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {project.description}
          </p>

          <div className="pt-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Technology Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-4">
            {project.liveUrl && (
              <Button href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
                Live Project
              </Button>
            )}
            {project.githubUrl && (
              <Button
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <Github className="h-4 w-4" />
                Source Code
              </Button>
            )}
            <Button to="/contact" variant="outline">
              Discuss a Similar Project
            </Button>
          </div>
        </div>
      </SectionContainer>
    </>
  );
}
