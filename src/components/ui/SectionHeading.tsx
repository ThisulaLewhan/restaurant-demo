import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  size?: "md" | "lg";
  className?: string;
}

/**
 * Section heading. Wired to `useScrollReveal` through data-anim hooks:
 * the title unmasks line by line, the optional subtitle rises in.
 */
export function SectionHeading({
  title,
  subtitle,
  align = "left",
  size = "lg",
  className = "",
}: SectionHeadingProps) {
  const centered = align === "center";
  const titleSize =
    size === "lg"
      ? "text-[clamp(2.6rem,6vw,5.5rem)]"
      : "text-[clamp(2.2rem,4.4vw,3.75rem)]";

  return (
    <div
      className={`flex flex-col gap-6 ${
        centered ? "items-center text-center" : "items-start text-left"
      } ${className}`}
    >
      <h2
        data-anim="lines"
        className={`font-serif font-medium leading-[0.98] tracking-[-0.025em] text-[#F5F0EC] text-balance ${titleSize}`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          data-anim="fade"
          className={`max-w-xl text-base leading-relaxed text-[#A9A19C] sm:text-lg ${
            centered ? "mx-auto" : ""
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
