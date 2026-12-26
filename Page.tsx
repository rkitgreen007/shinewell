import { getSalons, getShopProducts } from "@/lib/queries";
import MarketplaceClient from "@/components/MarketplaceClient";

export const revalidate = 60;

export default async function HomePage() {
  const [salons, shopProducts] = await Promise.all([getSalons(), getShopProducts()]);
  return <MarketplaceClient initialSalons={salons} shopProducts={shopProducts} />;
}
