"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { isProductImageSource } from "@/lib/product-display";

type Props = {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

function ImageContent({ src, alt, sizes, className = "", priority }: Props) {
  const [failed, setFailed] = useState(false);
  if (!isProductImageSource(src) || failed) {
    return <div role={alt ? "img" : undefined} aria-label={alt ? alt + " — image unavailable" : undefined}
      aria-hidden={alt ? undefined : true}
      className={"absolute inset-0 flex items-center justify-center bg-stone text-muted " + className}>
      <div className="flex h-[72%] w-[72%] flex-col items-center justify-center gap-2 border border-charcoal/15">
        <ImageIcon aria-hidden="true" className="h-5 w-5" strokeWidth={1.2} />
        <span className="text-center text-[9px] font-medium uppercase tracking-[0.16em]">Image unavailable</span>
      </div>
    </div>;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority}
    unoptimized={/^https?:\/\//i.test(src)} className={className} onError={() => setFailed(true)} />;
}

/** Remount on source changes so a previous image failure never hides a new image. */
export function ProductImage(props: Props) {
  return <ImageContent key={props.src ?? ""} {...props} />;
}
