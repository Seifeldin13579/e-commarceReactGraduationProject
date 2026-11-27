import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAuthUserAction } from "@/app/actions/auth";
import { HomeHeader } from "@/components/home/home-header";
import { Icon } from "@/components/home/icon";
import { StoreFooter } from "@/components/home/store-footer";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { getBrands } from "@/services/brands";

export default async function ProfileSettingsPage() {
  const user = await getCurrentAuthUserAction();
  if (!user) redirect("/login");
  const brandResult = await getBrands({ limit: 12 }).then((result) => ({ result })).catch((error: unknown) => ({ error }));
  const brands = "result" in brandResult ? brandResult.result.data.map(({ _id, name }) => ({ _id, name })) : [];
  const brandsError = "error" in brandResult ? (brandResult.error instanceof Error ? brandResult.error.message : "Brands are temporarily unavailable.") : undefined;

  return <><HomeHeader brands={brands} brandsError={brandsError} catalogHref="/products" brandHref="/products" shopHref="/products" /><main>
    <section className="profile-hero"><div className="site-container profile-hero-inner"><nav aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>My Account</span></nav><div><span className="profile-hero-icon"><Icon name="user" /></span><div><h1>My Account</h1><p>Manage your addresses and account settings</p></div></div></div></section>
    <section className="site-container profile-layout"><nav className="profile-sidebar" aria-label="Account navigation"><h2>My Account</h2><Link href="/profile/addresses"><span><Icon name="pin" /></span>My Addresses<i>›</i></Link><Link className="is-active" href="/profile/settings"><span><Icon name="settings" /></span>Settings<i>›</i></Link></nav><ProfileSettings initialProfile={{ name: user.name, email: "", phone: "" }} userId={user.id} role={user.role} /></section>
  </main><StoreFooter /></>;
}
