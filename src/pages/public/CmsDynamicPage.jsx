import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import SeoHead from '@/components/common/SeoHead';
import { LoadingSkeleton } from '@/components/common/StateFeedback';
import BlockRenderer from '@/features/page-builder/BlockRenderer';
import { validatePageSections } from '@/features/page-builder/blockRegistry';
import NotFoundPage from '@/pages/public/NotFoundPage';
import { getPublishedPageBySlug } from '@/services/firebase/cmsService';
import { isFirebaseConfigured } from '@/services/firebase/config';

export default function CmsDynamicPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    getPublishedPageBySlug(slug.toLowerCase())
      .then((doc) => {
        if (active) setPage(doc);
      })
      .catch(() => {
        if (active) setPage(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20">
        <LoadingSkeleton rows={3} />
      </div>
    );
  }

  if (!page || page.status !== 'published') {
    return <NotFoundPage />;
  }

  const sections = validatePageSections(page.sections || []);

  return (
    <>
      <SeoHead
        title={page.seo?.title || `${page.title} | WeJAG Technologies`}
        description={page.seo?.description || ''}
        canonicalPath={`/${page.slug}`}
      />
      {sections.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </>
  );
}
