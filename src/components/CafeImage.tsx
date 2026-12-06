import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface CafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export default function CafeImage({ src, alt, className = '' }: CafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EDE6DA] to-[#DFD5C5] dark:from-[#27231E] dark:to-[#1C1915] text-[#6E6356] dark:text-[#A99F92] p-4 ${className}`}
      >
        <Coffee className="w-6 h-6 opacity-70" />
        <span className="text-xs font-medium text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
