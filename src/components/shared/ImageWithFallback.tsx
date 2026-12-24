import { useState } from 'react';
import { Shield } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

/**
 * Resilient media wrapper following the zero-broken-image policy.
 * Renders a branded CSS gradient fallback if the image fails to load.
 */
export function ImageWithFallback({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-[#EAF2FF] via-[#DCE8FF] to-[#C8DBFF] text-[#17233A] ${aspectClass} ${className}`}
      >
        <Shield className="w-8 h-8 text-[#185ADB]" aria-hidden="true" />
        <span className="max-w-xs px-4 text-center text-sm font-medium text-[#17233A]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EAF2FF] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
