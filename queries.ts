import { shopifyFetch } from "./shopify";
import type { Salon, ShopProduct, ShopifyCart, CartAttribute } from "./types";

// 1. Fetch Salons (Shopify Collections with custom metafields)
export async function getSalons(cityFilter?: string): Promise<Salon[]> {
  const query = `
    query GetSalons {
      collections(first: 20) {
        edges {
          node {
            id
            handle
            title
            description
            image { url }
            city: metafield(namespace: "shinewell", key: "city") { value }
            address: metafield(namespace: "shinewell", key: "address") { value }
            rating: metafield(namespace: "shinewell", key: "rating") { value }
            reviews: metafield(namespace: "shinewell", key: "reviews_count") { value }
            tags: metafield(namespace: "shinewell", key: "tags") { value }
            products(first: 20) {
              edges {
                node {
                  id
                  title
                  description
                  productType
                  featuredImage { url }
                  duration: metafield(namespace: "shinewell", key: "duration_minutes") { value }
                  variants(first: 1) {
                    edges {
                      node {
                        id
                        price { amount currencyCode }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const data = await shopifyFetch<any>({ query, cache: "revalidate" as any });
    const salons: Salon[] = data.collections.edges
      .filter((e: any) => e.node.handle !== "shop-prodotti" && e.node.handle !== "frontpage")
      .map(({ node }: any) => ({
        id: node.id,
        handle: node.handle,
        name: node.title,
        description: node.description,
        city: node.city?.value || "Torino",
        address: node.address?.value || "Centro Città",
        rating: parseFloat(node.rating?.value || "4.9"),
        reviewsCount: parseInt(node.reviews?.value || "120", 10),
        imageUrl:
          node.image?.url ||
          "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80",
        tags: node.tags?.value ? JSON.parse(node.tags.value) : ["Parrucchiere", "Estetica"],
        services: node.products.edges.map(({ node: p }: any) => {
          const variant = p.variants.edges[0]?.node;
          return {
            id: p.id,
            variantId: variant?.id || "",
            title: p.title,
            description: p.description,
            price: variant?.price.amount || "0.00",
            currencyCode: variant?.price.currencyCode || "EUR",
            durationMinutes: parseInt(p.duration?.value || "45", 10),
            category: p.productType || "Trattamento",
            imageUrl: p.featuredImage?.url,
          };
        }),
      }));

    if (cityFilter && cityFilter !== "Tutte") {
      return salons.filter((s) => s.city.toLowerCase().includes(cityFilter.toLowerCase()));
    }
    return salons;
  } catch (err) {
    console.warn("Using fallback Italian salons (configure .env.local to connect Shopify):", err);
    return FALLBACK_SALONS;
  }
}

// 2. Fetch Physical Beauty Products (from collection "shop-prodotti")
export async function getShopProducts(): Promise<ShopProduct[]> {
  const query = `
    query GetShopProducts {
      collection(handle: "shop-prodotti") {
        products(first: 12) {
          edges {
            node {
              id
              handle
              title
              description
              vendor
              featuredImage { url }
              variants(first: 1) {
                edges {
                  node {
                    id
                    price { amount currencyCode }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const data = await shopifyFetch<any>({ query });
    const edges = data.collection?.products?.edges || [];
    if (!edges.length) return FALLBACK_PRODUCTS;

    return edges.map(({ node }: any) => {
      const variant = node.variants.edges[0]?.node;
      return {
        id: node.id,
        variantId: variant?.id || "",
        handle: node.handle,
        title: node.title,
        description: node.description,
        vendor: node.vendor,
        price: variant?.price.amount || "0.00",
        currencyCode: variant?.price.currencyCode || "EUR",
        imageUrl: node.featuredImage?.url || "",
      };
    });
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

// 3. Shopify Cart Mutations (Supports both Bookings with custom attributes & Products)
const CART_FRAGMENT = `
  id
  checkoutUrl
  totalQuantity
  cost {
    subtotalAmount { amount currencyCode }
  }
  lines(first: 50) {
    edges {
      node {
        id
        quantity
        attributes { key value }
        merchandise {
          ... on ProductVariant {
            id
            title
            product { title featuredImage { url } }
            price { amount currencyCode }
          }
        }
      }
    }
  }
`;

function formatCart(raw: any): ShopifyCart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    subtotalAmount: raw.cost.subtotalAmount.amount,
    currencyCode: raw.cost.subtotalAmount.currencyCode,
    lines: raw.lines.edges.map(({ node }: any) => ({
      id: node.id,
      variantId: node.merchandise.id,
      title: node.merchandise.product.title,
      quantity: node.quantity,
      price: node.merchandise.price.amount,
      currencyCode: node.merchandise.price.currencyCode,
      imageUrl: node.merchandise.product.featuredImage?.url,
      attributes: node.attributes || [],
    })),
  };
}

export async function createCartAndAdd(
  variantId: string,
  quantity = 1,
  attributes: CartAttribute[] = []
): Promise<ShopifyCart> {
  const query = `
    mutation CartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart { ${CART_FRAGMENT} }
      }
    }
  `;
  const data = await shopifyFetch<any>({
    query,
    variables: {
      input: {
        lines: [{ merchandiseId: variantId, quantity, attributes }],
      },
    },
  });
  return formatCart(data.cartCreate.cart);
}

export async function addToCart(
  cartId: string,
  variantId: string,
  quantity = 1,
  attributes: CartAttribute[] = []
): Promise<ShopifyCart> {
  const query = `
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ${CART_FRAGMENT} }
      }
    }
  `;
  const data = await shopifyFetch<any>({
    query,
    variables: {
      cartId,
      lines: [{ merchandiseId: variantId, quantity, attributes }],
    },
  });
  return formatCart(data.cartLinesAdd.cart);
}

export async function removeFromCart(cartId: string, lineId: string): Promise<ShopifyCart> {
  const query = `
    mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ${CART_FRAGMENT} }
      }
    }
  `;
  const data = await shopifyFetch<any>({
    query,
    variables: { cartId, lineIds: [lineId] },
  });
  return formatCart(data.cartLinesRemove.cart);
}

// Fallback demo data when Shopify credentials are not yet set
const FALLBACK_SALONS: Salon[] = [
  {
    id: "gid://shopify/Collection/1",
    handle: "atelier-nero-oro-torino",
    name: "Atelier Nero & Oro",
    description: "Hair styling editoriale, balayage su misura e trattamenti alla cheratina nel cuore di Torino.",
    city: "Torino",
    address: "Via Roma 142, 10121 Torino TO",
    rating: 4.9,
    reviewsCount: 312,
    imageUrl: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80",
    tags: ["Parrucchiere", "Colore", "Make-Up"],
    services: [
      {
        id: "p1",
        variantId: "gid://shopify/ProductVariant/101",
        title: "Taglio Donna & Piega Gloss",
        description: "Consulenza d'immagine, lavaggio rilassante, taglio sartoriale e piega luminosa.",
        price: "65.00",
        currencyCode: "EUR",
        durationMinutes: 60,
        category: "Parrucchiere",
      },
      {
        id: "p2",
        variantId: "gid://shopify/ProductVariant/102",
        title: "Balayage Couture + Olaplex",
        description: "Schiariture naturali effetto sole con trattamento ricostruttore.",
        price: "145.00",
        currencyCode: "EUR",
        durationMinutes: 150,
        category: "Colore",
      },
    ],
  },
  {
    id: "gid://shopify/Collection/2",
    handle: "maison-lumiere-milano",
    name: "Maison Lumière Brera",
    description: "Studio make-up artist, laminazione ciglia e manicure semipermanente di lusso.",
    city: "Milano",
    address: "Via Solferino 24, 20121 Milano MI",
    rating: 5.0,
    reviewsCount: 489,
    imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80",
    tags: ["Make-Up", "Unghie", "Viso"],
    services: [
      {
        id: "p3",
        variantId: "gid://shopify/ProductVariant/103",
        title: "Make-Up Evento / Sera",
        description: "Trucco professionale long-lasting con applicazione ciglia a ciuffetti.",
        price: "95.00",
        currencyCode: "EUR",
        durationMinutes: 60,
        category: "Make-Up",
      },
      {
        id: "p4",
        variantId: "gid://shopify/ProductVariant/104",
        title: "Semipermanente Rinforzato",
        description: "Dry manicure russa con base rubber rinforzante.",
        price: "55.00",
        currencyCode: "EUR",
        durationMinutes: 50,
        category: "Unghie",
      },
    ],
  },
];

const FALLBACK_PRODUCTS: ShopProduct[] = [
  {
    id: "prod-1",
    variantId: "gid://shopify/ProductVariant/201",
    handle: "olio-oro-capelli",
    title: "ShineWell Elisir Oro 100ml",
    description: "Olio secco termoprotettore all'argan bio e camelia per capelli luminosi.",
    vendor: "shinewell.ai",
    price: "38.00",
    currencyCode: "EUR",
    imageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "prod-2",
    variantId: "gid://shopify/ProductVariant/202",
    handle: "siero-viso-vitamina-c",
    title: "Siero Glow Vitamina C 30ml",
    description: "Boost antiossidante e illuminante pre-makeup.",
    vendor: "shinewell.ai",
    price: "49.00",
    currencyCode: "EUR",
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80",
  },
];
