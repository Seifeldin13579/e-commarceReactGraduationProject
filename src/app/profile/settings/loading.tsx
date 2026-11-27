import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";

export default function ProfileSettingsLoading() {
  return <><HomeHeader brands={[]} catalogHref="/products" brandHref="/products" shopHref="/products" /><main aria-busy="true" aria-label="Loading account settings"><section className="profile-hero"><div className="site-container profile-hero-inner"><span className="profile-skeleton-line" /><span className="profile-skeleton-title" /></div></section><section className="site-container profile-layout"><div className="profile-sidebar profile-skeleton-sidebar"><i /><i /><i /></div><div className="profile-skeleton-content"><span /><i /><i /></div></section></main><StoreFooter /></>;
}
