import React, { useState } from 'react';
import { FALLBACK_SVG } from '../data/images';

interface EditorialImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({ src, alt, className = '', ...rest }) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  React.useEffect(() => {
    setImgSrc(src || FALLBACK_SVG);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) setImgSrc(FALLBACK_SVG);
      }}
      className={className}
      {...rest}
    />
  );
};
