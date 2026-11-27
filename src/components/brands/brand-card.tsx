"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface BrandCardProps {
  id: string;
  name: string;
  image: string;
}

export function BrandCard({ id, name, image }: BrandCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Link className="brand-card" href={`/products?brand=${encodeURIComponent(id)}`} aria-label={`Shop ${name} products`}>
      <span className="brand-card-image">
        {image && !imageFailed ? <Image src={image} alt={name} fill sizes="(max-width: 640px) 42vw, (max-width: 1050px) 28vw, 210px" onError={() => setImageFailed(true)} /> : <span className="brand-logo-fallback" aria-hidden="true">{name}</span>}
      </span>
      <span className="brand-card-name">{name}</span>
    </Link>
  );
}
