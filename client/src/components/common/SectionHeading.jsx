export default function SectionHeading({ eyebrow, title, text, align = 'center', light = false }) {
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-2xl`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className={`mt-3 text-2xl font-semibold sm:text-3xl md:text-5xl ${light ? '!text-ivory' : ''}`}>{title}</h2>
      <span className={`mt-5 block h-px w-14 bg-gold ${align === 'center' ? 'mx-auto' : ''}`} />
      {text && <p className={`mt-5 leading-relaxed ${light ? 'text-ivory/80' : 'text-silver'}`}>{text}</p>}
    </div>
  );
}
