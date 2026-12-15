import SectionContainer from '@/components/common/SectionContainer';
import ContactForm from '@/features/inquiries/ContactForm';

export default function ContactSection() {
  return (
    <SectionContainer
      id="contact"
      eyebrow="Get in Touch"
      title="Start a Conversation"
      description="Have a web or mobile project in mind? Send us your requirements and we will follow up."
      className="bg-slate-900/30 border-t border-slate-800/60"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-950/80 p-6 sm:p-8">
        <ContactForm />
      </div>
    </SectionContainer>
  );
}
