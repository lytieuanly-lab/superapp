import React, { useState } from 'react';
import { ImageOff, Building2 } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  variant?: 'default' | 'logo' | 'branch' | 'poster';
  onClick?: () => void;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  variant = 'default',
  onClick,
}) => {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || hasError) {
    if (variant === 'logo') {
      return (
        <div className={`inline-flex items-center gap-2 ${className}`}>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#005993] text-white font-bold text-sm tracking-tight">
            VB
          </span>
        </div>
      );
    }

    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF4FA] via-[#F8FAFC] to-[#E2ECF7] border border-slate-200 text-slate-500 p-4 text-center ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        {variant === 'branch' ? (
          <Building2 className="h-8 w-8 text-[#005993]/70 mb-2" strokeWidth={1.6} />
        ) : (
          <ImageOff className="h-7 w-7 text-[#005993]/60 mb-2" strokeWidth={1.6} />
        )}
        <span className="text-xs font-medium text-slate-600 line-clamp-2 max-w-[220px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onClick={onClick}
      onLoad={() => setLoaded(true)}
      onError={() => setHasError(true)}
      className={`${className} transition-opacity duration-200 ${
        loaded ? 'opacity-100' : 'opacity-85'
      } ${onClick ? 'cursor-zoom-in' : ''}`}
    />
  );
};
