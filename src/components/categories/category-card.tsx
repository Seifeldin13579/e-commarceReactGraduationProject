"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Category } from "@/types/category";
import type { SubCategory } from "@/types/subcategory";

export function CategoryCard({ category, subcategories }: { category: Category; subcategories: SubCategory[] }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const productsHref = `/products?category=${encodeURIComponent(category._id)}`;

  return (
    <article className={`category-page-card${isExpanded ? " is-expanded" : ""}`}>
      <Link className="category-page-card-main" href={productsHref} aria-label={`Shop ${category.name}`}>
        <span className="category-page-image-wrap">
          {!hasImageError && category.image ? (
            <Image
              src={category.image}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 44vw, (max-width: 1050px) 28vw, 18vw"
              className="category-page-image"
              onError={() => setHasImageError(true)}
            />
          ) : <span className="category-page-image-fallback" aria-hidden="true">{category.name.slice(0, 1)}</span>}
        </span>
        <strong>{category.name}</strong>
      </Link>
      {subcategories.length > 0 ? (
        <>
          <button
            className="category-subcategory-toggle"
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((expanded) => !expanded)}
          >
            {isExpanded ? "Hide Subcategories" : "View Subcategories"}<span aria-hidden="true">{isExpanded ? "−" : "→"}</span>
          </button>
          {isExpanded ? (
            <ul className="category-subcategory-list" aria-label={`${category.name} subcategories`}>
              {subcategories.map((subcategory) => <li key={subcategory._id}>{subcategory.name}</li>)}
            </ul>
          ) : null}
        </>
      ) : null}
    </article>
  );
}
