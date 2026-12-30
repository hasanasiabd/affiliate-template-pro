import Image from "next/image";
import { Headphones, Keyboard, LampDesk, Monitor, Mouse, Package } from "lucide-react";

const ICONS: Record<string, typeof Mouse> = {
  mouse: Mouse,
  keyboard: Keyboard,
  monitor: Monitor,
  desk: LampDesk,
  audio: Headphones,
};

/**
 * Product visual without retailer imagery. When the admin has not uploaded
 * an image, render a flat editorial panel tinted by the product hue with the
 * category icon and brand initials — no stock-photo or Amazon image needed.
 */
export default function ProductVisual({
  image,
  imageAlt,
  hue,
  category,
  brand,
  title,
  large = false,
}: {
  image: string;
  imageAlt: string;
  hue: number;
  category: string;
  brand: string;
  title: string;
  large?: boolean;
}) {
  if (image) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--card)]">
        <Image
          src={image}
          alt={imageAlt || title}
          fill
          unoptimized
          sizes={large ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 640px) 100vw, 33vw"}
          className="object-cover"
        />
      </div>
    );
  }

  const Icon = ICONS[category] ?? Package;
  const initials = brand
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const h = ((hue % 360) + 360) % 360;

  return (
    <div
      role="img"
      aria-label={imageAlt || title}
      className="relative aspect-[4/3] w-full overflow-hidden"
      style={{ backgroundColor: `hsl(${h} 32% 87%)` }}
    >
      {/* flat backdrop shapes */}
      <div
        aria-hidden
        className="absolute -right-10 -top-14 h-48 w-48 rounded-full"
        style={{ backgroundColor: `hsl(${h} 38% 78%)` }}
      />
      <div
        aria-hidden
        className="absolute -bottom-16 -left-8 h-44 w-44 rounded-full"
        style={{ backgroundColor: `hsl(${h} 30% 80%)` }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-10"
        style={{ backgroundColor: `hsl(${h} 26% 74%)` }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pb-6">
        <Icon
          aria-hidden
          strokeWidth={1.4}
          className={large ? "h-24 w-24" : "h-16 w-16"}
          style={{ color: `hsl(${h} 45% 26%)` }}
        />
        <span
          aria-hidden
          className={`font-display font-semibold tracking-wide ${large ? "text-2xl" : "text-lg"}`}
          style={{ color: `hsl(${h} 40% 30%)` }}
        >
          {initials}
        </span>
      </div>
    </div>
  );
}
