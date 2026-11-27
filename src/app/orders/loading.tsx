import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function OrdersLoading() {
  return <><HomeHeader brands={[]} catalogHref="/products" brandHref="/products" shopHref="/products" /><main className="orders-page" aria-busy="true" aria-label="Loading orders"><div className="site-container orders-container"><span className="orders-skeleton-crumb" /><span className="orders-skeleton-title" /><div className="orders-skeleton-list">{Array.from({ length: 4 }, (_, index) => <div className="orders-skeleton-card" key={index}><span /><div><i /><i /><i /><b /></div></div>)}</div></div></main><StoreFooter /></>;
}
