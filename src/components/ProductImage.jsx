import React, { useState } from 'react';
import { SHARED_JAR_IMAGE, resolveProductImage } from '../data/products';

const ProductImage = ({
  product,
  className = '',
  imgClassName = '',
  showFlavourChip = true,
  chipSize = 'md',
}) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolved = resolveProductImage(product);
  const isFallback = resolved.isSharedFallback || failedSrc === resolved.src;
  const src = isFallback ? SHARED_JAR_IMAGE : resolved.src;

  const handleError = () => {
    if (!isFallback) {
      setFailedSrc(resolved.src);
    }
  };

  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden bg-stone-100 ${className}`}>
      <img
        src={src}
        alt={`${product.nameHi} - ${product.nameEn}`}
        loading="lazy"
        decoding="async"
        onError={handleError}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
      {showFlavourChip && isFallback && (
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/55 via-black/15 to-transparent ${
            chipSize === 'sm' ? 'p-1.5 pt-4' : 'p-3 pt-8'
          }`}
        >
          <span
            className={`max-w-full truncate rounded-full bg-surface/95 text-primary font-semibold shadow-sm backdrop-blur-xs border border-primary/15 ${
              chipSize === 'sm'
                ? 'px-2 py-0.5 text-[9px] leading-tight'
                : 'px-3 py-1 text-xs leading-tight'
            }`}
          >
            {product.nameHi}
          </span>
        </div>
      )}
    </div>
  );
};

export default ProductImage;
