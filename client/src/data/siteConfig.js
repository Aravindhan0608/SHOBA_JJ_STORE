import heroDryFruitsImg from '../assets/images/hero-dry-fruits.jpg';
import aboutStoryImg from '../assets/images/about-story.jpg';

// Single source of truth for brand and contact details.
// ALL values below are placeholders. Replace with the client's real details.
const siteConfig = {
  name: 'SHOBA JJ STORE',
  tagline: 'Nature’s finest, delivered fresh.', // placeholder tagline, editable
  description:
    'Premium dry fruits and nuts, carefully sourced and packed fresh for your family.',
  contact: {
    phone: '+91 99656 77789',
    email: 'shoba2026@gmail.com',
    whatsappNumber: '919965677789', // country code + number, digits only
    address: [
      '10-7/25, Sarayu Nathi Street',
      'Mahatma Gandhi Nagar, Madurai - 625014',
      'Tamil Nadu, India',
    ],
    hours: 'Mon – Sat, 9:00 AM – 8:00 PM', // placeholder
  },
  // Local photography assets; ProductImage falls back to NutArt SVG if unavailable.
  heroImage: heroDryFruitsImg,
  aboutImage: aboutStoryImg,
  // Paste a Google Maps embed URL here when the client's location is confirmed.
  mapEmbedUrl: '',
  navLinks: [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
  ],
};

export const whatsappLink = (message = '') =>
  `https://wa.me/${siteConfig.contact.whatsappNumber}${
    message ? `?text=${encodeURIComponent(message)}` : ''
  }`;

export default siteConfig;
