import { useState } from 'react';
import { CheckCircle2, Loader2, Send, TriangleAlert } from 'lucide-react';
import { validateContact } from '../../utils/validators';
import { sendContactMessage } from '../../services/contactService';

const EMPTY = { name: '', email: '', phone: '', message: '' };

const inputCls = (hasError) =>
  `mt-2 min-h-[48px] w-full rounded-xl border bg-obsidian px-4 py-3 text-base text-ivory placeholder:text-silver/70 transition-colors focus:outline-none sm:text-sm ${
    hasError ? 'border-red-400 focus:border-red-400' : 'border-line focus:border-gold'
  }`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ivory">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [serverError, setServerError] = useState('');

  const errors = validateContact(values);
  const show = (field) => (touched[field] ? errors[field] : undefined);

  const bind = (field) => ({
    id: `contact-${field}`,
    name: field,
    value: values[field],
    onChange: (e) => setValues((v) => ({ ...v, [field]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
    'aria-invalid': Boolean(show(field)),
    'aria-describedby': show(field) ? `contact-${field}-error` : undefined,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(errors).length > 0) return;

    setStatus('sending');
    setServerError('');
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        message: values.message.trim(),
      });
      setStatus('success'); // shown only after the server confirms
      setValues(EMPTY);
      setTouched({});
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'We could not send your message right now. Please try WhatsApp or call us instead.'
      );
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-line bg-charcoal p-10 text-center shadow-card" role="status">
        <CheckCircle2 size={44} className="text-gold" strokeWidth={1.5} />
        <h2 className="mt-5 text-3xl font-semibold">Message received</h2>
        <p className="mt-3 max-w-sm text-silver">Thank you for getting in touch. We will reply as soon as we can.</p>
        <button type="button" onClick={() => setStatus('idle')} className="mt-7 text-sm font-semibold text-gold-light underline-offset-4 hover:underline">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border border-line bg-charcoal p-5 shadow-card sm:p-10">
      <h2 className="text-2xl font-semibold sm:text-3xl">Send us a message</h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Full name" error={show('name')}>
          <input type="text" autoComplete="name" placeholder="Your name" className={inputCls(show('name'))} {...bind('name')} />
        </Field>
        <Field id="contact-phone" label="Phone number" error={show('phone')}>
          <input type="tel" autoComplete="tel" placeholder="+91 00000 00000" className={inputCls(show('phone'))} {...bind('phone')} />
        </Field>
      </div>

      <Field id="contact-email" label="Email address" error={show('email')}>
        <input type="email" autoComplete="email" placeholder="you@example.com" className={inputCls(show('email'))} {...bind('email')} />
      </Field>

      <Field id="contact-message" label="Message" error={show('message')}>
        <textarea rows={5} placeholder="How can we help you?" className={`${inputCls(show('message'))} resize-y`} {...bind('message')} />
        <p className="mt-1 text-right text-xs text-silver">{values.message.trim().length}/1000</p>
      </Field>

      {status === 'error' && (
        <div role="alert" className="flex gap-3 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" /> {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold tracking-wide text-obsidian transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {status === 'sending' ? <><Loader2 size={16} className="animate-spin" /> Sending...</> : <><Send size={16} /> Send Message</>}
      </button>
    </form>
  );
}
