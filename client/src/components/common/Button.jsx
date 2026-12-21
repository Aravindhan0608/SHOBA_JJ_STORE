import { Link } from 'react-router-dom';

const base =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold tracking-wide transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed';

const variants = {
  gold: 'bg-[#C9A244] text-[#141311] shadow-[0_1px_4px_rgba(24,22,19,0.08)] hover:bg-[#B89135] hover:shadow-[0_4px_12px_rgba(201,162,68,0.2)]',
  dark: 'border border-[#181613] bg-[#181613] text-white hover:border-[#B89135] hover:bg-[#C9A244] hover:text-[#141311]',
  outline: 'border border-[#C9A244]/85 bg-white text-[#85641A] hover:bg-[#C9A244] hover:text-[#141311]',
  'gold-outline': 'border border-[#C9A244]/85 bg-white text-[#85641A] hover:bg-[#C9A244] hover:text-[#141311]',
  'outline-light': 'border border-[#DDD5C4] bg-white text-[#181613] hover:border-[#C9A244] hover:bg-[#FAF8F3]',
};

// Renders a router <Link> when `to` is set, an <a> when `href` is set, otherwise a <button>.
export default function Button({ variant = 'gold', to, href, className = '', children, ...rest }) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return <button className={cls} {...rest}>{children}</button>;
}
