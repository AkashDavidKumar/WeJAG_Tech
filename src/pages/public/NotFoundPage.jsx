import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import Button from '@/components/common/Button';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found | WeJAG Technologies" canonicalPath="/404" />
      <SectionContainer className="text-center py-28">
        <div className="mx-auto max-w-md space-y-5">
          <p className="text-5xl font-bold text-sky-400">404</p>
          <h1 className="text-2xl font-bold text-white">Page Not Found</h1>
          <p className="text-sm text-slate-400">
            The page you are looking for does not exist or has been moved.
          </p>
          <Button to="/">Return Home</Button>
        </div>
      </SectionContainer>
    </>
  );
}
