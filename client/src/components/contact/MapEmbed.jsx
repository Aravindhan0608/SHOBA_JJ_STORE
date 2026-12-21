import { MapPin } from 'lucide-react';
import siteConfig from '../../data/siteConfig';

// Shows the real Google Map once `mapEmbedUrl` is set in siteConfig; a placeholder until then.
export default function MapEmbed() {
  const url = siteConfig.mapEmbedUrl;
  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE4D7] bg-white shadow-[0_2px_12px_rgba(24,22,19,0.04)]">
      {url ? (
        <iframe title={`${siteConfig.name} location`} src={url} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0 md:h-96" />
      ) : (
        <div className="flex h-72 flex-col items-center justify-center border border-dashed border-[#DFD7C6] bg-[#FAF8F3] px-6 text-center md:h-96">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E2D6B8] bg-white text-[#8C6A1D]"><MapPin size={24} strokeWidth={1.5} /></span>
          <p className="mt-4 font-display text-2xl font-semibold text-[#181613]">Google Map placeholder</p>
          <p className="mt-2 max-w-sm text-sm text-[#5B564E]">The store location map will appear here once the business address is confirmed.</p>
        </div>
      )}
    </div>
  );
}
