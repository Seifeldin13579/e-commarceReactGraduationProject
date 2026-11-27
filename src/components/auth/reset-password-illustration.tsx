import { Icon } from "@/components/home/icon";

export function ResetPasswordIllustration() {
  return (
    <section className="reset-promo" aria-labelledby="reset-promo-title">
      <div className="reset-art" aria-hidden="true">
        <span className="reset-art-orb reset-art-orb-one" />
        <span className="reset-art-orb reset-art-orb-two" />
        <span className="reset-art-orb reset-art-orb-three" />
        <div className="reset-art-cards">
          <span className="reset-art-card reset-art-mail"><Icon name="mail" /></span>
          <span className="reset-art-card reset-art-lock"><Icon name="lock" /></span>
          <span className="reset-art-card reset-art-shield"><Icon name="shield" /></span>
        </div>
        <div className="reset-art-dots"><i /><i /><i /></div>
      </div>
      <h2 id="reset-promo-title">Reset Your Password</h2>
      <p>Don’t worry, it happens to the best of us. We’ll help you get back into your account in no time.</p>
      <div className="reset-promo-perks"><span><Icon name="mail" /> Email Verification</span><span><Icon name="shield" /> Secure Reset</span><span><Icon name="lock" /> Encrypted</span></div>
    </section>
  );
}
