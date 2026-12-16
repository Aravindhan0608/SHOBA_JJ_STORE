import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import siteConfig, { whatsappLink } from '../../data/siteConfig';

function getSafeTelHref(phone) {
  if (typeof phone !== 'string') return null;
  const cleaned = phone.replace(/[^+\d]/g, '');
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15 || /^910+$|^0+$/.test(digits)) return null;
  return `tel:${cleaned}`;
}

function getSafeMailHref(email) {
  if (typeof email !== 'string') return null;
  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return null;
  if (/@example\.(com|org|net)$/i.test(trimmed)) return null;
  return `mailto:${trimmed}`;
}

export default function ContactInfo() {
  const { contact } = siteConfig;
  const telHref = getSafeTelHref(contact.phone);
  const mailHref = getSafeMailHref(contact.email);
  const rows = [
    {
      icon: Phone,
      label: 'Phone',
      node: telHref ? (
        <a href={telHref} className="transition-colors hover:text-gold-light">{contact.phone}</a>
      ) : (
        <span>{contact.phone}</span>
      ),
    },
    {
      icon: Mail,
      label: 'Email',
      node: mailHref ? (
        <a href={mailHref} className="break-all transition-colors hover:text-gold-light">{contact.email}</a>
      ) : (
        <span className="break-all">{contact.email}</span>
      ),
    },
    { icon: MapPin, label: 'Address', node: contact.address.map((l) => <span key={l} className="block">{l}</span>) },
    { icon: Clock, label: 'Hours', node: contact.hours },
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-obsidian-950 p-6 text-ivory shadow-card sm:p-10">
      <div>
        <h2 className="text-2xl font-semibold !text-ivory sm:text-3xl">Contact details</h2>
        <ul className="mt-8 space-y-6">
          {rows.map(({ icon: Icon, label, node }) => (
            <li key={label} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-charcoal text-gold-light"><Icon size={18} /></span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{label}</p>
                <div className="mt-1 text-sm leading-relaxed text-ivory/90">{node}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <a
          href={whatsappLink(`Hello ${siteConfig.name}, I would like to know more about your products.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-obsidian transition-colors hover:bg-gold-light"
        >
          <MessageCircle size={18} /> Chat on WhatsApp
        </a>
        <p className="mt-4 text-xs text-silver/80">Contact details are placeholders for the demo.</p>
      </div>
    </div>
  );
}
