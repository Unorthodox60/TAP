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
 * Single source of truth for currency, delivery thresholds, products, and contact.
 * Do NOT hardcode the rupee symbol or product prices anywhere outside this file.
 */
export const CURRENCY_SYMBOL = '₹';

export const WHATSAPP_NUMBER = '917905045552';

export const DELIVERY_CONFIG = {
  freeAbove: 999,
  flatFee: 50,
} as const;

export const formatPrice = (amount: number): string => `${CURRENCY_SYMBOL}${amount}`;

export const products: Product[] = [
  {
    id: 'nimbu',
    nameHi: 'नींबू का अचार',
    nameEn: 'Lemon Pickle',
    category: 'traditional',
    image: 'mango_pickle',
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
    image: 'garlic_pickle',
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
    image: 'garlic_pickle',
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
    image: 'garlic_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'mango_pickle',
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
    image: 'garlic_pickle',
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
    image: 'dry_fruit_pickle',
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

export const buildOrderWhatsAppUrl = (details: {
  orderId: string;
  name: string;
  phone: string;
  street: string;
  landmark?: string;
  pincode: string;
  items: Array<{ nameHi: string; weight: string; quantity: number; lineTotal: number }>;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentStatus: string;
  notes?: string;
}): string => {
  const shortId = details.orderId.slice(0, 8);
  const itemsText = details.items
    .map(
      (item) =>
        `• ${item.quantity}x ${item.nameHi} (${item.weight}) - ${formatPrice(item.lineTotal)}`
    )
    .join('\n');

  const deliveryText =
    details.deliveryCharge === 0 ? 'FREE' : formatPrice(details.deliveryCharge);
  const addressLine = `${details.street}${details.landmark ? `, ${details.landmark}` : ''} - ${details.pincode}`;

  const message = `*New Order #${shortId}*\n\n*Name:* ${details.name}\n*Phone:* ${details.phone}\n*Address:* ${addressLine}\n\n*Items:*\n${itemsText}\n\n*Subtotal:* ${formatPrice(details.subtotal)}\n*Delivery:* ${deliveryText}\n*Total:* ${formatPrice(details.total)}\n*Payment:* ${details.paymentStatus}${details.notes ? `\n*Notes:* ${details.notes}` : ''}`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};
