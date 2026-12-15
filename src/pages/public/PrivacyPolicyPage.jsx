import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';

export default function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy | WeJAG Technologies"
        description="Privacy Policy for WeJAG Technologies (wejag.com)."
        canonicalPath="/privacy-policy"
      />
      <SectionContainer eyebrow="Legal" title="Privacy Policy">
        <div className="max-w-3xl space-y-6 text-sm sm:text-base text-slate-300 leading-relaxed">
          <p>
            WeJAG Technologies respects your privacy. This policy outlines how inquiry details
            submitted through <strong>https://wejag.com</strong> are collected, stored, and used.
          </p>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-white">1. Information We Collect</h2>
            <p className="text-slate-400">
              When you submit a contact inquiry, we collect your name, email address, phone number,
              selected service, optional budget range, and project message solely to respond to your
              request.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-white">2. Data Protection</h2>
            <p className="text-slate-400">
              Inquiry records are restricted to authorized WeJAG Technologies team members and are
              never sold or shared with third-party marketers.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-white">3. Contact</h2>
            <p className="text-slate-400">
              For privacy questions or data deletion requests, contact us at{' '}
              <a href="mailto:contact@wejag.com" className="text-sky-400 hover:underline">
                contact@wejag.com
              </a>
              .
            </p>
          </section>
        </div>
      </SectionContainer>
    </>
  );
}
