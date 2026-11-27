import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAuthUserAction } from "@/app/actions/auth";
import { getMyAddressesAction } from "@/app/actions/addresses";
import { HomeHeader } from "@/components/home/home-header";
import { Icon } from "@/components/home/icon";
import { StoreFooter } from "@/components/home/store-footer";
import { AddressesManager } from "@/components/profile/addresses-manager";
import { getBrands } from "@/services/brands";

export default async function ProfileAddressesPage() {
  const user = await getCurrentAuthUserAction();
  if (!user) redirect("/login");
  const [addressesResult, brandsResult] = await Promise.allSettled([getMyAddressesAction(), getBrands({ limit: 12 })]);
  const addresses = addressesResult.status === "fulfilled" && addressesResult.value.status === "success" ? addressesResult.value.addresses : [];
  const addressError = addressesResult.status === "rejected"
    ? errorMessage(addressesResult.reason)
    : addressesResult.value.status === "error" ? addressesResult.value.message : undefined;
  const brands = brandsResult.status === "fulfilled" ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name })) : [];
  const brandsError = brandsResult.status === "rejected" ? errorMessage(brandsResult.reason) : undefined;

  return <><HomeHeader brands={brands} brandsError={brandsError} catalogHref="/products" brandHref="/products" shopHref="/products" /><main>
    <section className="profile-hero"><div className="site-container profile-hero-inner"><nav aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>My Account</span></nav><div><span className="profile-hero-icon"><Icon name="user" /></span><div><h1>My Account</h1><p>Manage your addresses and account settings</p></div></div></div></section>
    <section className="site-container profile-layout"><nav className="profile-sidebar" aria-label="Account navigation"><h2>My Account</h2><Link className="is-active" href="/profile/addresses"><span><Icon name="pin" /></span>My Addresses<i>›</i></Link><Link href="/profile/settings"><span><Icon name="user" /></span>Settings<i>›</i></Link></nav><AddressesManager initialAddresses={addresses} initialError={addressError} /></section>
  </main><StoreFooter /></>;
}

function errorMessage(error: unknown) { return error instanceof Error ? error.message : "Please try again in a moment."; }
