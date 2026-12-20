import React, { useState } from 'react';
import { Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';
import ProductDetailModal from './ProductDetailModal';
import {
  traditionalProducts,
  dryFruitProducts,
  formatPrice,
  buildProductWhatsAppUrl,
} from '../data/products';

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

const ProductCard = ({ product, onOpenDetail }) => {
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const addToCart = useStore((state) => state.addToCart);
  const setIsCartOpen = useStore((state) => state.setIsCartOpen);

  const hasVariants = product.variants && product.variants.length > 0;
  const currentVariant = hasVariants
    ? product.variants[selectedWeightIdx] || product.variants[0]
    : null;
  const isPreorder = product.tags?.includes('preorder');
  const isSpicy = product.tags?.includes('spicy');

  const whatsappUrl = buildProductWhatsAppUrl(product, currentVariant?.weight);

  const handleAddToCart = () => {
    if (!hasVariants || !currentVariant || !product.inStock) {
      toast.error('Currently unavailable.');
      return;
    }
    addToCart(product.id, currentVariant.weight);
    toast.success(`${product.nameEn} added to cart`);
    setIsCartOpen(true);
  };

  return (
    <motion.div
      className="card flex flex-col group relative bg-white rounded-[24px] overflow-hidden border border-highlight/10 shadow-sm"
      variants={cardVariants}
      whileHover={{
        y: -6,
        boxShadow: 'var(--shadow-glow-gold)',
        borderColor: 'rgba(255, 179, 0, 0.4)',
        transition: { type: 'spring', stiffness: 300, damping: 25 },
      }}
    >
      {isPreorder && (
        <motion.div
          className="absolute top-3 right-3 z-10 bg-highlight text-on-surface text-xs font-bold px-3 py-1.5 rounded-badge flex items-center shadow-md overflow-hidden"
          initial={{ '--shimmer-x': '-100%' }}
          whileInView={{ '--shimmer-x': '200%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 0.5, ease: 'easeInOut' }}
          style={{
            backgroundImage:
              'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.6) 50%, transparent 70%)',
            backgroundSize: '200% 100%',
            backgroundPositionX: 'var(--shimmer-x)',
          }}
        >
          <Tag className="w-3 h-3 mr-1" /> Preorder
        </motion.div>
      )}

      {isSpicy && (
        <motion.div
          className="absolute top-3 left-3 z-10 bg-accent text-white text-xs font-bold px-3 py-1.5 rounded-badge flex items-center shadow-md overflow-hidden"
          initial={{ '--shimmer-x': '-100%' }}
          whileInView={{ '--shimmer-x': '200%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 0.6, ease: 'easeInOut' }}
          style={{
            backgroundImage:
              'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)',
            backgroundSize: '200% 100%',
            backgroundPositionX: 'var(--shimmer-x)',
          }}
        >
          Spicy
        </motion.div>
      )}

      <div
        className="relative aspect-w-4 aspect-h-3 w-full bg-gray-100 overflow-hidden cursor-pointer"
        onClick={() => onOpenDetail(product)}
      >
        <picture>
          <source srcSet={`/images/${product.image}.webp`} type="image/webp" />
          <motion.img
            src={`/images/${product.image}.jpg`}
            alt={product.nameEn}
            loading="lazy"
            className="w-full h-full object-cover"
            style={{ minHeight: '200px' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            whileHover={{ scale: 1.03 }}
          />
        </picture>
      </div>

      <div className="p-5 md:p-6 flex flex-col flex-grow bg-white relative z-10">
        <h3
          className="font-heading font-bold text-xl text-primary mb-1 cursor-pointer hover:underline"
          onClick={() => onOpenDetail(product)}
        >
          {product.nameHi}
        </h3>
        <p className="text-on-surface/70 text-sm mb-3 font-medium">
          {product.nameEn}
        </p>

        {hasVariants && currentVariant && (
          <div className="mb-4">
            {product.variants.length > 1 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {product.variants.map((variant, idx) => (
                  <button
                    key={variant.weight}
                    type="button"
                    onClick={() => setSelectedWeightIdx(idx)}
                    className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${selectedWeightIdx === idx
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-on-surface/70 border-gray-300 hover:border-primary'
                      }`}
                  >
                    {variant.weight}
                  </button>
                ))}
              </div>
            )}
            <div className="text-[#D4A017] font-bold text-lg">
              {product.variants.length === 1 ? `${currentVariant.weight} — ` : ''}
              {formatPrice(currentVariant.price)}
            </div>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-2">
          <div className="flex gap-2 w-full">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!hasVariants || !product.inStock}
              className="btn-primary flex-1 text-sm py-2.5 bg-[#4CAF50] hover:bg-[#45a049] border-[#4CAF50] hover:border-[#45a049] !text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {product.inStock ? 'Add to Cart' : 'Out of stock'}
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex-1 text-sm py-2.5 text-center flex items-center justify-center gap-1"
            >
              Order on WhatsApp
            </a>
          </div>

          {isPreorder && (
            <a href="#preorder" className="btn-secondary w-full text-sm py-2.5">
              Preorder Batch
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const ProductGrid = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <div className="py-24 bg-surface relative">
      <ProductDetailModal
        key={selectedProduct?.id || 'closed'}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <section id="pickles" className="mb-24">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4">
              Our Traditional Range
            </h2>
            <p className="text-on-surface/80 max-w-2xl mx-auto text-lg">
              Made with cold-pressed mustard oil and sun-dried spices, following our
              grandmother's sacred recipes.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.1,
                },
              },
            }}
          >
            {traditionalProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={setSelectedProduct}
              />
            ))}
          </motion.div>
        </section>

        <section
          id="dry-fruit"
          className="bg-primary/5 rounded-[2rem] p-8 md:p-12 border border-primary/10"
        >
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <span className="text-accent font-bold tracking-widest uppercase text-xs mb-3 block">
              Premium Collection
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4">
              Dry Fruit Pickles
            </h2>
            <p className="text-on-surface/80 max-w-2xl mx-auto text-lg">
              A rich, festive blend of premium nuts and raisins steeped in aromatic
              spices. Perfect for gifting and special occasions.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.1,
                },
              },
            }}
          >
            {dryFruitProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={setSelectedProduct}
              />
            ))}
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default ProductGrid;
