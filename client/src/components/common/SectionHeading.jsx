export default function SectionHeading({ eyebrow, title, text, align = 'center' }) {
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-2xl`}>
      {eyebrow && <p className="eyebrow !text-[#8C6A1D]">{eyebrow}</p>}
      <h2 className="mt-3 text-2xl font-semibold !text-[#181613] sm:text-3xl md:text-5xl">{title}</h2>
      <span className={`mt-5 block h-px w-12 bg-[#C9A244] ${align === 'center' ? 'mx-auto' : ''}`} />
      {text && <p className="mt-5 leading-relaxed text-[#5B564E]">{text}</p>}
    </div>
  );
}
