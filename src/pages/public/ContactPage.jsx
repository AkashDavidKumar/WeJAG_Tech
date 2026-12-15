import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import SeoHead from '@/components/common/SeoHead';
import SectionContainer from '@/components/common/SectionContainer';
import ContactForm from '@/features/inquiries/ContactForm';
import { useSiteContent } from '@/context/SiteContentContext';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const defaultService = searchParams.get('service') || '';
  const { siteSettings } = useSiteContent();

  return (
    <>
      <SeoHead
        title="Contact Us | WeJAG Technologies"
        description="Get in touch with WeJAG Technologies to discuss your web or mobile application development project."
        canonicalPath="/contact"
      />

      <SectionContainer
        eyebrow="Contact"
        title="Let's Discuss Your Project"
        description="Fill out the form below and our team will review your requirements."
      >
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8">
            <ContactForm defaultService={defaultService} />
          </div>

          <aside className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8 h-fit">
            <h2 className="text-lg font-semibold text-white">Direct Contact</h2>
            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-white">Email</p>
                  <a
                    href={`mailto:${siteSettings.company.email}`}
                    className="text-slate-400 hover:text-sky-400"
                  >
                    {siteSettings.company.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-white">Phone</p>
                  <p className="text-slate-400">{siteSettings.company.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-white">Location</p>
                  <p className="text-slate-400">{siteSettings.company.address}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </SectionContainer>
    </>
  );
}
