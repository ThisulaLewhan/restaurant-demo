interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

/**
 * Consistent editorial heading lockup with standardized GSAP reveal hooks.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const alignment =
    align === "center" ? "text-center mx-auto items-center" : "text-left items-start";

  return (
    <div className={`flex flex-col gap-3.5 ${alignment} ${className}`}>
      <p
        data-reveal="eyebrow"
        className="text-xs font-medium uppercase tracking-[0.24em] text-[#E04448]"
      >
        {eyebrow}
      </p>
      <h2
        data-reveal="heading"
        className="font-serif text-3xl font-medium leading-[1.08] tracking-[-0.015em] text-[#F5F0EC] sm:text-5xl lg:text-[3.25rem]"
      >
        {title}
      </h2>
      {subtitle && (
        <p
          data-reveal="copy"
          className={`max-w-xl text-base leading-relaxed text-[#A9A19C] sm:text-lg ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
