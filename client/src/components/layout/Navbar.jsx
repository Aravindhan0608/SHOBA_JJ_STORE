import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import siteConfig from '../../data/siteConfig';
import Container from '../common/Container';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  // Close mobile menu on Escape and lock background scroll while open.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const linkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium tracking-wide transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-[#C9A244] after:transition-all after:duration-300 ${
      isActive ? 'text-[#8C6A1D] after:w-full' : 'text-[#5B564E] hover:text-[#181613] after:w-0 hover:after:w-full'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE4D7] bg-white/95 backdrop-blur">
      <Container className="flex h-[76px] items-center justify-between gap-3 sm:h-20">
        <Link to="/" className="min-w-0 leading-none" aria-label={`${siteConfig.name} home`}>
          <span className="block truncate font-display text-lg font-bold tracking-wide text-[#181613] sm:text-2xl">
            {siteConfig.name}
          </span>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8C6A1D] sm:tracking-[0.3em]">
            Dry Fruits &amp; Nuts
          </span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex" aria-label="Main">
          {siteConfig.navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center md:hidden">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DEC9] bg-white text-[#181613] transition-colors hover:border-[#C9A244] hover:bg-[#FAF8F3]"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </Container>

      {open && (
        <nav id="mobile-menu" className="animate-fade-up max-h-[calc(100dvh-4.75rem)] overflow-y-auto border-t border-[#EAE4D7] bg-white md:hidden" aria-label="Mobile">
          <Container className="flex flex-col py-2">
            {siteConfig.navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center border-b border-[#EAE4D7] py-3.5 text-base font-medium transition-colors last:border-0 ${
                    isActive ? 'text-[#8C6A1D]' : 'text-[#181613] hover:text-[#8C6A1D]'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </Container>
        </nav>
      )}
    </header>
  );
}
