import type { ImgHTMLAttributes } from 'react';

const PLACEHOLDER = '/images/placeholder.svg';

// <img> que muestra una imagen de reemplazo si la URL falta o está rota
export default function ProductImage({ src, alt, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      {...rest}
      src={src || PLACEHOLDER}
      alt={alt}
      onError={(e) => {
        e.currentTarget.onerror = null; // evita un bucle si el reemplazo también falla
        e.currentTarget.src = PLACEHOLDER;
      }}
    />
  );
}