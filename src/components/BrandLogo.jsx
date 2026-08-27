import React from 'react';
import logoImg from '../assets/images/tivora_logo_emblem_1787421639843.jpg';

export default function BrandLogo({
  size = 'md',
  showText = true,
  className = '',
  textClassName = '',
  imgClassName = ''
}) {
  const sizeMap = {
    xs: { img: 'w-6 h-6', text: 'text-xs tracking-[0.25em]' },
    sm: { img: 'w-7 h-7', text: 'text-sm tracking-[0.3em]' },
    md: { img: 'w-8 h-8 sm:w-9 sm:h-9', text: 'text-lg sm:text-xl tracking-[0.35em]' },
    lg: { img: 'w-11 h-11', text: 'text-2xl sm:text-3xl tracking-[0.4em]' },
    xl: { img: 'w-16 h-16', text: 'text-3xl sm:text-4xl tracking-[0.45em]' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 group select-none ${className}`}>
      {/* 3D Gold Crest Emblem */}
      <div className={`relative flex items-center justify-center rounded-full overflow-hidden shrink-0 border border-[#d4af37]/50 bg-black/90 shadow-[0_0_16px_rgba(212,175,55,0.3)] transition-all duration-300 group-hover:border-[#d4af37] group-hover:shadow-[0_0_24px_rgba(212,175,55,0.55)] group-hover:scale-105 ${currentSize.img} ${imgClassName}`}>
        <img
          src={logoImg}
          alt="TÎVØRĄ Emblem"
          className="w-full h-full object-cover rounded-full"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Typography */}
      {showText && (
        <span className={`font-light text-white uppercase transition-colors group-hover:text-accent font-sans whitespace-nowrap ${currentSize.text} ${textClassName}`}>
          TÎV<span className="text-accent font-normal">Ø</span>RĄ
        </span>
      )}
    </div>
  );
}
