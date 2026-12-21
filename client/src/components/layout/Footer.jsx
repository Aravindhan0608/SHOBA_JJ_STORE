import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import siteConfig, { whatsappLink } from '../../data/siteConfig';
import categories from '../../data/categories';
import Container from '../common/Container';

const colTitle = 'mb-5 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#8C6A1D]';
const linkCls = 'inline-flex min-h-[44px] items-center py-2 text-sm text-[#5B564E] transition-colors hover:text-[#8C6A1D] sm:min-h-0 sm:py-0.5';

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

export default function Footer() {
  const { contact } = siteConfig;
  const telHref = getSafeTelHref(contact.phone);
  const mailHref = getSafeMailHref(contact.email);
  return (
    <footer className="border-t border-[#EAE4D7] bg-[#FAF8F3] text-[#181613]">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 sm:gap-12 sm:py-16 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-bold tracking-wide text-[#181613] sm:text-2xl">{siteConfig.name}</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#8C6A1D] sm:tracking-[0.3em]">
            Dry Fruits &amp; Nuts
          </p>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#5B564E]">{siteConfig.description}</p>
        </div>

        <div>
          <h3 className={`${colTitle} !text-[#8C6A1D]`}>Explore</h3>
          <ul className="space-y-0.5 sm:space-y-3">
            {siteConfig.navLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={`${colTitle} !text-[#8C6A1D]`}>Categories</h3>
          <ul className="space-y-0.5 sm:space-y-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop?category=${c.slug}`} className={linkCls}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={`${colTitle} !text-[#8C6A1D]`}>Contact</h3>
          <ul className="space-y-1 text-sm text-[#5B564E] sm:space-y-3.5">
            <li className="flex items-center gap-3 sm:items-start">
              <Phone size={16} className="shrink-0 text-[#9B7521] sm:mt-0.5" />
              {telHref ? (
                <a href={telHref} className="inline-flex min-h-[44px] items-center py-2 transition-colors hover:text-[#8C6A1D] sm:min-h-0 sm:py-0">{contact.phone}</a>
              ) : (
                <span className="py-2 sm:py-0">{contact.phone}</span>
              )}
            </li>
            <li className="flex items-center gap-3 sm:items-start">
              <Mail size={16} className="shrink-0 text-[#9B7521] sm:mt-0.5" />
              {mailHref ? (
                <a href={mailHref} className="inline-flex min-h-[44px] items-center break-all py-2 transition-colors hover:text-[#8C6A1D] sm:min-h-0 sm:py-0">{contact.email}</a>
              ) : (
                <span className="break-all py-2 sm:py-0">{contact.email}</span>
              )}
            </li>
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-[#9B7521]" />
              <span>{contact.address.map((line) => <span key={line} className="block">{line}</span>)}</span>
            </li>
            <li className="pt-1">
              <a href={whatsappLink(`Hello ${siteConfig.name}, I have a question.`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C9A244] bg-white px-5 py-2.5 text-sm font-medium text-[#181613] transition-colors hover:bg-[#C9A244] hover:text-[#141311]">
                <MessageCircle size={16} /> Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-[#EAE4D7]">
        <Container className="flex flex-col items-center justify-between gap-2 py-6 text-center text-xs text-[#736D63] sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <p>Demo website. Contact details are placeholders.</p>
        </Container>
      </div>
    </footer>
  );
}
