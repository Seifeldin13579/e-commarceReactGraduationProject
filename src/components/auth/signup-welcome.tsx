import { Icon } from "@/components/home/icon";
import type { ProductReview } from "@/types/product";

export function SignupWelcome({ testimonial, reviewError }: { testimonial?: ProductReview; reviewError?: string }) {
  return (
    <section className="signup-welcome" aria-labelledby="signup-welcome-heading">
      <h2 id="signup-welcome-heading">Welcome to <span>FreshCart</span></h2>
      <p className="signup-welcome-lead">Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.</p>
      <div className="signup-benefits">
        <Benefit icon="quality" title="Premium Quality" description="Premium quality products sourced from trusted suppliers." />
        <Benefit icon="delivery" title="Fast Delivery" description="Same-day delivery available in most areas" />
        <Benefit icon="secure" title="Secure Shopping" description="Your data and payments are completely secure" />
      </div>
      {testimonial ? (
        <article className="signup-testimonial">
          <div className="signup-reviewer-avatar" aria-hidden="true">{testimonial.user.name.slice(0, 1).toUpperCase()}</div>
          <div className="signup-testimonial-content">
            <strong>{testimonial.user.name}</strong>
            <span className="signup-review-stars" aria-label={`${testimonial.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, index) => <span key={index} className={index < Math.round(testimonial.rating) ? "is-filled" : ""}>★</span>)}
            </span>
          </div>
          <blockquote>{testimonial.review}</blockquote>
        </article>
      ) : reviewError ? (
        <p className="signup-review-feedback" role="status">Customer feedback is temporarily unavailable.</p>
      ) : (
        <p className="signup-review-empty">Customer feedback will appear here when available.</p>
      )}
    </section>
  );
}

function Benefit({ icon, title, description }: { icon: "quality" | "delivery" | "secure"; title: string; description: string }) {
  return (
    <div className="signup-benefit">
      <span aria-hidden="true">{icon === "quality" ? <b>★</b> : <Icon name={icon === "delivery" ? "truck" : "shield"} />}</span>
      <div><strong>{title}</strong><p>{description}</p></div>
    </div>
  );
}
