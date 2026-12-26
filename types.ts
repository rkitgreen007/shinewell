export interface SalonService {
  id: string;
  variantId: string;
  title: string;
  description: string;
  price: string;
  currencyCode: string;
  durationMinutes: number;
  category: string;
  imageUrl?: string;
}

export interface Salon {
  id: string;
  handle: string;
  name: string;
  description: string;
  city: string;
  address: string;
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  tags: string[];
  services: SalonService[];
}

export interface ShopProduct {
  id: string;
  variantId: string;
  handle: string;
  title: string;
  description: string;
  price: string;
  currencyCode: string;
  imageUrl: string;
  vendor: string;
}

export interface CartAttribute {
  key: string;
  value: string;
}

export interface CartItem {
  id: string; // Shopify CartLine ID
  variantId: string;
  title: string;
  quantity: number;
  price: string;
  currencyCode: string;
  imageUrl?: string;
  attributes: CartAttribute[];
}

export interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  subtotalAmount: string;
  currencyCode: string;
  lines: CartItem[];
}
