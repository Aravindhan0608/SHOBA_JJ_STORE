import { MapPin } from 'lucide-react';
import siteConfig from '../../data/siteConfig';

// Shows the real Google Map once `mapEmbedUrl` is set in siteConfig; a placeholder until then.
export default function MapEmbed() {
  const url = siteConfig.mapEmbedUrl;
  return (
    <div className="overflow-hidden rounded-2xl border border-line shadow-card">
      {url ? (
        <iframe title={`${siteConfig.name} location`} src={url} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0 md:h-96" />
      ) : (
        <div className="flex h-72 flex-col items-center justify-center border border-dashed border-gold/25 bg-charcoal px-6 text-center md:h-96">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-obsidian text-gold-light"><MapPin size={24} strokeWidth={1.5} /></span>
          <p className="mt-4 font-display text-2xl font-semibold">Google Map placeholder</p>
          <p className="mt-2 max-w-sm text-sm text-silver">The store location map will appear here once the business address is confirmed.</p>
        </div>
      )}
    </div>
  );
}
