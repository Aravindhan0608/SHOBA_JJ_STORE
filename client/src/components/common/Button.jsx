import { Link } from 'react-router-dom';

const base =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold tracking-wide transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed';

const variants = {
  gold: 'bg-gold text-obsidian hover:bg-gold-light hover:shadow-card',
  dark: 'border border-gold/45 bg-charcoal-light text-ivory hover:border-gold hover:bg-gold hover:text-obsidian hover:shadow-card',
  outline: 'border border-gold/60 text-gold-light hover:bg-gold hover:text-obsidian',
  'outline-light': 'border border-ivory/40 text-ivory hover:border-gold hover:bg-ivory hover:text-obsidian',
};

// Renders a router <Link> when `to` is set, an <a> when `href` is set, otherwise a <button>.
export default function Button({ variant = 'gold', to, href, className = '', children, ...rest }) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return <button className={cls} {...rest}>{children}</button>;
}
