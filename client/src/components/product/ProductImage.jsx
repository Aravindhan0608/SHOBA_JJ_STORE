import { useEffect, useState } from 'react';
import NutArt from '../common/NutArt';

// Shows the real photo when one is set and loads; otherwise generated SVG artwork.
export default function ProductImage({ src, alt, category, className = '', priority = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) return <NutArt category={category} className={className} />;

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? undefined : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
