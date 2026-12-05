import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

interface ActionPillProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  external?: boolean;
  className?: string;
}

/**
 * Editorial pill CTA inspired by luxury hospitality buttons. Primary links that
 * open in a new tab carry an animated circular arrow badge; links within the
 * page and plain buttons carry none.
 */
export function ActionPill({
  href,
  onClick,
  children,
  variant = "primary",
  size = "md",
  external = false,
  className = "",
}: ActionPillProps) {
  // The diagonal arrow marks a link that opens a new tab, and only that.
  const showArrow = variant === "primary" && !!href && external;
  const padding = showArrow
    ? size === "sm"
      ? "pl-4 pr-1.5 py-1.5 text-xs"
      : "pl-6 pr-2 py-2 text-sm"
    : size === "sm"
      ? "px-4 py-2.5 text-xs"
      : "px-6 py-3 text-sm";

  const baseClasses =
    "group inline-flex items-center justify-center gap-3 rounded-full font-medium tracking-wide transition-[background-color,border-color,color,box-shadow] duration-300 cursor-pointer whitespace-nowrap";

  const variantClasses =
    variant === "primary"
      ? `${padding} bg-[#B32632] text-[#F5F0EC] hover:bg-[#E04448] shadow-[0_10px_30px_-10px_rgba(179,38,50,0.65)]`
      : variant === "secondary"
        ? "px-6 py-3 text-sm border border-white/15 bg-white/[0.03] text-[#F5F0EC] hover:border-[#E04448]/60 hover:bg-white/[0.07]"
        : "px-4 py-2 text-sm text-[#A9A19C] hover:text-[#F5F0EC]";

  const content = (
    <>
      <span>{children}</span>
      {showArrow && (
        <span
          aria-hidden="true"
          className={`flex items-center justify-center rounded-full bg-[#101010]/90 text-[#F5F0EC] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            size === "sm" ? "h-7 w-7" : "h-8 w-8"
          }`}
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={`${baseClasses} ${variantClasses} ${className}`}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
        className={`${baseClasses} ${variantClasses} ${className}`}
    >
      {content}
    </button>
  );
}
