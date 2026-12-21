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
        <a href={telHref} className="inline-flex min-h-[44px] items-center py-2 transition-colors hover:text-[#8C6A1D] sm:min-h-0 sm:py-0">{contact.phone}</a>
      ) : (
        <span>{contact.phone}</span>
      ),
    },
    {
      icon: Mail,
      label: 'Email',
      node: mailHref ? (
        <a href={mailHref} className="inline-flex min-h-[44px] items-center break-all py-2 transition-colors hover:text-[#8C6A1D] sm:min-h-0 sm:py-0">{contact.email}</a>
      ) : (
        <span className="break-all">{contact.email}</span>
      ),
    },
    { icon: MapPin, label: 'Address', node: contact.address.map((l) => <span key={l} className="block">{l}</span>) },
    { icon: Clock, label: 'Hours', node: contact.hours },
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E2D6B8] bg-[#FAF8F3] p-6 text-[#181613] shadow-[0_2px_14px_rgba(24,22,19,0.04)] sm:p-10">
      <div>
        <h2 className="text-2xl font-semibold !text-[#181613] sm:text-3xl">Contact details</h2>
        <ul className="mt-8 space-y-4 sm:space-y-6">
          {rows.map(({ icon: Icon, label, node }) => (
            <li key={label} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E2D6B8] bg-white text-[#8C6A1D]"><Icon size={18} /></span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C6A1D]">{label}</p>
                <div className="mt-1 text-sm leading-relaxed text-[#5B564E]">{node}</div>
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
          className="mt-9 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C9A244] px-7 py-3.5 text-sm font-semibold text-[#141311] transition-colors hover:bg-[#B89135]"
        >
          <MessageCircle size={18} /> Chat on WhatsApp
        </a>
        <p className="mt-4 text-xs text-[#736D63]">Contact details are placeholders for the demo.</p>
      </div>
    </div>
  );
}
