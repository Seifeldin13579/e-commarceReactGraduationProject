"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface HeroCategory {
  _id: string;
  name: string;
  image: string;
}

export function HeroCarousel({ categories }: { categories: HeroCategory[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCategory = categories.length > 0 ? categories[activeIndex] : null;

  function moveSlide(direction: -1 | 1) {
    if (categories.length < 2) return;
    setActiveIndex((current) => (current + direction + categories.length) % categories.length);
  }

  return (
    <section className="hero-carousel" aria-label="Featured shopping categories">
      {activeCategory?.image ? (
        <Image
          className="hero-image"
          src={activeCategory.image}
          alt=""
          fill
          priority
          sizes="100vw"
        />
      ) : null}
      <div className="hero-tint" />
      {categories.length > 1 ? (
        <button className="hero-arrow hero-arrow-prev" onClick={() => moveSlide(-1)} type="button" aria-label="Previous category">
          ‹
        </button>
      ) : null}
      <div className="site-container hero-content" key={activeCategory?._id ?? "hero"}>
        <p className="hero-eyebrow">Thoughtfully picked for your everyday</p>
        <h1>Fresh Products Delivered<br className="desktop-break" /> to your Door</h1>
        <p className="hero-subtitle">
          {activeCategory ? `Explore ${activeCategory.name} and find something you love.` : "Discover everyday essentials, selected for you."}
        </p>
        <div className="hero-buttons">
          <Link className="button button-light" href="#featured">Shop Now</Link>
          <Link className="button button-outline-light" href="#promotions">View Deals</Link>
        </div>
      </div>
      {categories.length > 1 ? (
        <button className="hero-arrow hero-arrow-next" onClick={() => moveSlide(1)} type="button" aria-label="Next category">
          ›
        </button>
      ) : null}
      {categories.length > 1 ? (
        <div className="hero-dots" aria-label="Choose featured category">
          {categories.map((category, index) => (
            <button
              key={category._id}
              type="button"
              className={index === activeIndex ? "is-active" : ""}
              aria-label={`Show ${category.name}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

const storeBenefits = [
  { icon: "truck", title: "Free Shipping", description: "On orders over 500 EGP", tone: "blue" },
  { icon: "shield", title: "Secure Payment", description: "100% secure transactions", tone: "green" },
  { icon: "return", title: "Easy Returns", description: "14-day return policy", tone: "orange" },
  { icon: "support", title: "24/7 Support", description: "Dedicated support team", tone: "purple" },
] as const;

export function StoreBenefits() {
  return (
    <section className="benefits-band" aria-label="Shopping benefits">
      <div className="site-container benefits-grid">
        {storeBenefits.map((benefit) => (
          <div className="benefit-card" key={benefit.title}>
            <span className={`benefit-icon tone-${benefit.tone}`} aria-hidden="true">
              <BenefitIcon name={benefit.icon} />
            </span>
            <span><strong>{benefit.title}</strong><small>{benefit.description}</small></span>
          </div>
        ))}
      </div>
    </section>
  );
}

function BenefitIcon({ name }: { name: (typeof storeBenefits)[number]["icon"] }) {
  const iconPaths = {
    truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    return: <><path d="M4 7v5h5M5 12a7 7 0 1 0 2-5" /></>,
    support: <><path d="M4 13v-2a8 8 0 0 1 16 0v2" /><path d="M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2Zm16 0h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2Z" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}
