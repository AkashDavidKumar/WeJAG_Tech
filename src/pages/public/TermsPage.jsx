import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';

export default function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms & Conditions | WeJAG Technologies"
        description="Terms and Conditions for WeJAG Technologies (wejag.com)."
        canonicalPath="/terms-and-conditions"
      />
      <SectionContainer eyebrow="Legal" title="Terms & Conditions">
        <div className="max-w-3xl space-y-6 text-sm sm:text-base text-slate-300 leading-relaxed">
          <p>
            By accessing <strong>https://wejag.com</strong>, you agree to these Terms and
            Conditions governing the use of the WeJAG Technologies website.
          </p>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-white">1. Services &amp; Proposals</h2>
            <p className="text-slate-400">
              Information on this website is provided for general overview purposes. Formal project
              scopes, timelines, and pricing are governed by written service agreements.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-white">2. Intellectual Property</h2>
            <p className="text-slate-400">
              All WeJAG Technologies branding, copy, and custom site assets remain the property of
              WeJAG Technologies unless explicitly stated otherwise.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-white">3. Updates</h2>
            <p className="text-slate-400">
              [Editable Placeholder: Customize jurisdiction and additional legal clauses via the CMS
              as required.]
            </p>
          </section>
        </div>
      </SectionContainer>
    </>
  );
}
