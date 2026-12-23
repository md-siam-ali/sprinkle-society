import React from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'icon';
  tone?: 'rose' | 'white';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  tone = 'rose',
  showTagline = false,
  className = '',
}) => {
  const accent = tone === 'white' ? '#FFFFFF' : '#B76E79';
  const wordColor = tone === 'white' ? '#FFFFFF' : '#1A1A1A';
  const subColor = tone === 'white' ? 'rgba(255,255,255,0.82)' : '#B76E79';

  const monogramSvg = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={variant === 'icon' ? 'h-9 w-9 shrink-0' : 'h-10 w-10 shrink-0'}
      aria-hidden="true"
    >
      {/* Thin architectural arch frame */}
      <path
        d="M11 53V28C11 16.402 20.402 7 32 7C43.598 7 53 16.402 53 28V53C53 55.209 51.209 57 49 57H15C12.791 57 11 55.209 11 53Z"
        stroke={accent}
        strokeWidth="1.5"
      />
      {/* Three tiny sprinkle crown dots */}
      <circle cx="32" cy="13.5" r="1.8" fill={accent} />
      <circle cx="26" cy="15.8" r="1.25" fill={accent} />
      <circle cx="38" cy="15.8" r="1.25" fill={accent} />
      {/* Intertwined SS monogram */}
      <text
        x="18.5"
        y="43.5"
        fill={accent}
        fontFamily="'Playfair Display', Georgia, serif"
        fontSize="24"
        fontWeight="500"
      >
        S
      </text>
      <text
        x="29.5"
        y="46.8"
        fill={accent}
        fontFamily="'Playfair Display', Georgia, serif"
        fontSize="24"
        fontWeight="500"
      >
        S
      </text>
    </svg>
  );

  if (variant === 'icon') {
    return (
      <span className={`inline-flex items-center ${className}`} aria-label="Sprinkle Society">
        {monogramSvg}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {monogramSvg}
      <span className="flex flex-col leading-none">
        <span
          className="font-serif text-[17px] sm:text-[19px] font-medium tracking-[0.22em] uppercase"
          style={{ color: wordColor }}
        >
          SPRINKLE SOCIETY
        </span>
        {showTagline && (
          <span
            className="mt-1 text-[9.5px] tracking-[0.26em] uppercase font-normal"
            style={{ color: subColor }}
          >
            Made for Her, Loved by Her
          </span>
        )}
      </span>
    </span>
  );
};
