type DeliveryBadgeProps = {
  platform: "Uber Eats" | "PickMe Food";
  href: string;
};

/** How each app's name is set: the first word in white, the second in its accent. */
const WORDMARKS = {
  "Uber Eats": { first: "Uber", second: "Eats", accent: "#06C167" },
  "PickMe Food": { first: "PickMe", second: "Food", accent: "#FFC72C" }, // PickMe yellow
} as const;

/**
 * "Order on <app>" link with the app's name set in type on a dark pill to
 * match the site.
 */
export function DeliveryBadge({ platform, href }: DeliveryBadgeProps) {
  const mark = WORDMARKS[platform];
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Order on ${platform}`}
      className="group inline-flex items-center gap-4 rounded-full border border-white/12 bg-[#151414] py-2 pl-5 pr-2 transition-colors hover:border-white/30 hover:bg-[#1a1919]"
    >
      <span className="flex flex-col leading-none">
        <span className="text-[0.55rem] font-medium uppercase tracking-[0.22em] text-[#A9A19C]">Order on</span>
        <span aria-hidden="true" className="mt-1 font-sans text-[1.15rem] font-semibold tracking-[-0.03em] text-white">
          {mark.first} <span style={{ color: mark.accent }}>{mark.second}</span>
        </span>
      </span>
      <span
        aria-hidden="true"
        style={{ backgroundColor: mark.accent }}
        className="grid h-8 w-8 place-items-center rounded-full text-[#101010] transition-transform duration-300 group-hover:translate-x-0.5"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}
