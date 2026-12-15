import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import Button from '@/components/common/Button';
import { PREFERRED_CONTACT_METHODS } from '@/config/inquiries';
import { useSiteContent } from '@/context/SiteContentContext';
import { submitPublicInquiry } from '@/services/firebase/inquiryService';

const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-()\s]{7,20}$/, 'Please enter a valid phone number (7–20 digits).'),
  service: z.string().min(1, 'Please select a service.'),
  budget: z.string().optional(),
  preferredContact: z.enum(['email', 'phone', 'either']).default('either'),
  message: z.string().trim().min(10, 'Please describe your project (at least 10 characters).'),
  website: z.string().optional(), // Honeypot field
  consent: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the Privacy Policy to submit.' }),
  }),
});

export default function ContactForm({ defaultService = '' }) {
  const { enabledServices } = useSiteContent();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      service: defaultService,
      budget: '',
      preferredContact: 'either',
      message: '',
      website: '',
      consent: false,
    },
  });

  const onSubmit = async (data) => {
    setSubmitError('');
    try {
      await submitPublicInquiry(data);
      setSubmitted(true);
      reset();
    } catch (err) {
      setSubmitError(
        err?.message || 'Unable to submit your inquiry right now. Please try again later.'
      );
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-8 text-center space-y-4"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-semibold text-white">Inquiry Received</h3>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          Thank you for reaching out to WeJAG Technologies. Your inquiry has been securely recorded
          and our team will follow up via your preferred contact method.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting} className="space-y-5">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 flex items-start gap-3 text-xs text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Honeypot anti-spam field (hidden from human users) */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-slate-200 mb-1.5">
            Full Name <span className="text-sky-400">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            {...register('fullName')}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-rose-400">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-200 mb-1.5">
            Email Address <span className="text-sky-400">*</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            {...register('email')}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
          />
          {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-200 mb-1.5">
            Phone Number <span className="text-sky-400">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 00000 00000"
            {...register('phone')}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
          />
          {errors.phone && <p className="mt-1.5 text-xs text-rose-400">{errors.phone.message}</p>}
        </div>

        <div>
          <label htmlFor="service" className="block text-sm font-medium text-slate-200 mb-1.5">
            Service Interested In <span className="text-sky-400">*</span>
          </label>
          <select
            id="service"
            {...register('service')}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
          >
            <option value="">Select a service...</option>
            {enabledServices.map((svc) => (
              <option key={svc.id} value={svc.title}>
                {svc.title}
              </option>
            ))}
          </select>
          {errors.service && (
            <p className="mt-1.5 text-xs text-rose-400">{errors.service.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-slate-200 mb-1.5">
            Estimated Budget Range <span className="text-slate-500">(Optional)</span>
          </label>
          <select
            id="budget"
            {...register('budget')}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
          >
            <option value="">Prefer not to specify</option>
            <option value="Under $1,000">Under $1,000</option>
            <option value="$1,000 - $5,000">$1,000 – $5,000</option>
            <option value="$5,000 - $15,000">$5,000 – $15,000</option>
            <option value="$15,000+">$15,000+</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="preferredContact"
            className="block text-sm font-medium text-slate-200 mb-1.5"
          >
            Preferred Contact Method
          </label>
          <select
            id="preferredContact"
            {...register('preferredContact')}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
          >
            {PREFERRED_CONTACT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-slate-200 mb-1.5">
          Project Details <span className="text-sky-400">*</span>
        </label>
        <textarea
          id="message"
          rows={4}
          placeholder="Tell us about your project goals, timeline, and key features..."
          {...register('message')}
          className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-rose-400">{errors.message.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            {...register('consent')}
            className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-sky-500 focus:ring-sky-400"
          />
          <span>
            I agree to the{' '}
            <a href="/privacy-policy" className="text-sky-400 hover:underline">
              Privacy Policy
            </a>{' '}
            and consent to WeJAG Technologies reviewing my inquiry.
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1.5 text-xs text-rose-400">{errors.consent.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
      </Button>
    </form>
  );
}
