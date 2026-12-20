export type ProductCategory = 'traditional' | 'dry-fruit';

export interface ProductVariant {
  weight: string;
  price: number;
}

export interface Product {
  id: string;
  nameHi: string;
  nameEn: string;
  category: ProductCategory;
  image: string;
  variants: ProductVariant[];
  tags: string[];
  inStock: boolean;
}

/**
 * Single source of truth for currency, delivery thresholds, images, and contact.
 * Do NOT hardcode the rupee symbol or product prices anywhere outside this file.
 */
export const CURRENCY_SYMBOL = '₹';

export const WHATSAPP_NUMBER = '917905045552';

export const DELIVERY_CONFIG = {
  freeAbove: 999,
  flatFee: 50,
} as const;

/**
 * Replace /public/images/shared-jar.webp with your real jar photo to update
 * the hero, "Our Jars" strip, and every product awaiting its own photo.
 */
export const HERO_JAR_IMAGE = '/images/shared-jar.webp';
export const SHARED_JAR_IMAGE = '/images/shared-jar.webp';

/**
 * Add a product `id` here once its dedicated 4:5 WebP (<150KB) photo is placed
 * at /public/images/products/<id>.webp. Until then, cards display the shared
 * jar photo with a flavour-name chip (never repeated old stock jars).
 */
export const CUSTOM_PRODUCT_PHOTO_IDS = new Set<string>([]);

export const formatPrice = (amount: number): string => `${CURRENCY_SYMBOL}${amount}`;

const productImagePath = (id: string): string => `/images/products/${id}.webp`;

export const products: Product[] = [
  {
    id: 'nimbu',
    nameHi: 'नींबू का अचार',
    nameEn: 'Lemon Pickle',
    category: 'traditional',
    image: productImagePath('nimbu'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: [],
    inStock: true,
  },
  {
    id: 'mix',
    nameHi: 'मिक्स अचार',
    nameEn: 'Mix Pickle',
    category: 'traditional',
    image: productImagePath('mix'),
    variants: [
      { weight: '250g', price: 150 },
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['spicy'],
    inStock: true,
  },
  {
    id: 'lahsun-adrak',
    nameHi: 'लहसुन+अदरक अचार',
    nameEn: 'Garlic & Ginger Pickle',
    category: 'traditional',
    image: productImagePath('lahsun-adrak'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['spicy'],
    inStock: true,
  },
  {
    id: 'hari-mirch',
    nameHi: 'हरी मिर्च अचार',
    nameEn: 'Green Chilli Pickle',
    category: 'traditional',
    image: productImagePath('hari-mirch'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['spicy'],
    inStock: true,
  },
  {
    id: 'gajar',
    nameHi: 'गाजर का अचार',
    nameEn: 'Carrot Pickle',
    category: 'traditional',
    image: productImagePath('gajar'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: [],
    inStock: true,
  },
  {
    id: 'karela',
    nameHi: 'करेला अचार',
    nameEn: 'Bitter Gourd Pickle',
    category: 'traditional',
    image: productImagePath('karela'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: [],
    inStock: true,
  },
  {
    id: 'amla',
    nameHi: 'आंवला अचार',
    nameEn: 'Amla Pickle',
    category: 'traditional',
    image: productImagePath('amla'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: [],
    inStock: true,
  },
  {
    id: 'suran',
    nameHi: 'सूरन अचार',
    nameEn: 'Suran (Yam) Pickle',
    category: 'traditional',
    image: productImagePath('suran'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['spicy'],
    inStock: true,
  },
  {
    id: 'singhada',
    nameHi: 'सिंघाड़ा अचार',
    nameEn: 'Singhada (Water Chestnut) Pickle',
    category: 'traditional',
    image: productImagePath('singhada'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: [],
    inStock: true,
  },
  {
    id: 'kathal',
    nameHi: 'कटहल अचार',
    nameEn: 'Kathal (Jackfruit) Pickle',
    category: 'traditional',
    image: productImagePath('kathal'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['spicy'],
    inStock: true,
  },
  {
    id: 'aam',
    nameHi: 'आम का अचार',
    nameEn: 'Mango Pickle',
    category: 'traditional',
    image: productImagePath('aam'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['preorder', 'spicy'],
    inStock: true,
  },
  {
    id: 'mooli',
    nameHi: 'मूली का अचार',
    nameEn: 'Radish Pickle',
    category: 'traditional',
    image: productImagePath('mooli'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: [],
    inStock: true,
  },
  {
    id: 'amla-murabba',
    nameHi: 'आंवला मुरब्बा',
    nameEn: 'Amla Murabba',
    category: 'traditional',
    image: productImagePath('amla-murabba'),
    variants: [
      { weight: '500g', price: 300 },
      { weight: '1kg', price: 600 },
    ],
    tags: ['sweet'],
    inStock: true,
  },
  {
    id: 'lal-mirch',
    nameHi: 'लाल मिर्च अचार',
    nameEn: 'Red Chilli Pickle',
    category: 'traditional',
    image: productImagePath('lal-mirch'),
    variants: [
      { weight: '500g', price: 500 },
      { weight: '1kg', price: 1000 },
    ],
    tags: ['spicy'],
    inStock: true,
  },
  {
    id: 'mix-dry-fruit',
    nameHi: 'मिक्स ड्राई फ्रूट अचार (काजू-बादाम)',
    nameEn: 'Mix Dry Fruit Pickle (Kaju-Badam)',
    category: 'dry-fruit',
    image: productImagePath('mix-dry-fruit'),
    variants: [
      { weight: '500g', price: 600 },
      { weight: '1kg', price: 1200 },
    ],
    tags: ['preorder', 'festive'],
    inStock: true,
  },
];

export const traditionalProducts: Product[] = products.filter(
  (product) => product.category === 'traditional'
);

export const dryFruitProducts: Product[] = products.filter(
  (product) => product.category === 'dry-fruit'
);

export const getProductById = (id: string): Product | undefined =>
  products.find((product) => product.id === id);

export const getVariant = (
  product: Product | undefined,
  weight?: string
): ProductVariant | undefined => {
  if (!product || product.variants.length === 0) return undefined;
  if (!weight) return product.variants[0];
  return product.variants.find((variant) => variant.weight === weight) || product.variants[0];
};

export const getDeliveryCharge = (subtotal: number): number =>
  subtotal >= DELIVERY_CONFIG.freeAbove ? 0 : DELIVERY_CONFIG.flatFee;

export const getAmountForFreeDelivery = (subtotal: number): number =>
  Math.max(0, DELIVERY_CONFIG.freeAbove - subtotal);

export const resolveProductImage = (
  product: Product
): { src: string; isSharedFallback: boolean } => {
  if (CUSTOM_PRODUCT_PHOTO_IDS.has(product.id)) {
    return { src: product.image, isSharedFallback: false };
  }
  return { src: SHARED_JAR_IMAGE, isSharedFallback: true };
};

export const buildProductWhatsAppUrl = (product: Product, weight?: string): string => {
  const variant = getVariant(product, weight);
  const message = variant
    ? `मुझे ${product.nameHi} (${variant.weight} - ${formatPrice(variant.price)}) चाहिए`
    : `Hello Triveni Achar, I would like to order ${product.nameEn}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

export const buildPreorderWhatsAppUrl = (details: {
  name: string;
  phone: string;
  productId: string;
  weight: string;
  quantity: string;
  delivery: string;
  notes?: string;
}): string => {
  const product = getProductById(details.productId);
  const variant = getVariant(product, details.weight);
  const pickleDetails =
    product && variant
      ? `${product.nameHi} (${variant.weight} - ${formatPrice(variant.price)})`
      : product?.nameHi || details.productId;

  const message = `*New Preorder*\n\n*Name:* ${details.name}\n*Phone:* ${details.phone}\n*Pickle:* ${pickleDetails} (${details.quantity} jar)\n*Delivery:* ${details.delivery}\n*Notes:* ${details.notes || 'None'}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

