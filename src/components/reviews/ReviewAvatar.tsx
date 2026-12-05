import { useId } from "react";
import type { Review } from "@/data/restaurant";

/** Hair shapes drawn over a 40 x 40 portrait. */
function Hair({ style, color }: { style: Review["avatar"]["style"]; color: string }) {
  const top = "M12.5 16.5C12.5 10 16 8.5 20 8.5s7.5 1.5 7.5 8c-1.5-3.5-4.5-4.5-7.5-4.5s-6 1-7.5 4.5Z";
  switch (style) {
    case "long":
      return (
        <path
          fill={color}
          d="M12 17c0-7.5 4-9 8-9s8 1.5 8 9l.5 11c-1.5 1-3 1-3.5 0l.5-11c-1.5-3.5-3.5-4.5-5.5-4.5s-4 1-5.5 4.5l.5 11c-.5 1-2 1-3.5 0Z"
        />
      );
    case "bun":
      return (
        <g fill={color}>
          <circle cx="20" cy="7.6" r="3.3" />
          <path d={top} />
        </g>
      );
    case "curly":
      return (
        <g fill={color}>
          {[
            [13.2, 15],
            [14.6, 11.2],
            [17.8, 9.2],
            [22, 9.2],
            [25.4, 11.2],
            [26.8, 15],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.3" />
          ))}
        </g>
      );
    default:
      return <path fill={color} d={top} />;
  }
}

/**
 * Small illustrated portrait used as a reviewer's profile picture: head and
 * shoulders on a coloured disc. Drawn in SVG, so no photos of real people.
 */
export function ReviewAvatar({
  avatar,
  background,
  shirt,
}: {
  avatar: Review["avatar"];
  background: string;
  shirt: string;
}) {
  // useId output can hold characters that break url(#...), so keep only safe ones.
  const clipId = `avatar${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="h-11 w-11 shrink-0 rounded-full">
      <circle cx="20" cy="20" r="20" fill={background} />
      <clipPath id={clipId}>
        <circle cx="20" cy="20" r="20" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {avatar.style === "long" && <Hair style="long" color={avatar.hair} />}
        <ellipse cx="20" cy="40" rx="14" ry="10" fill={shirt} />
        <rect x="17" y="22" width="6" height="7" rx="2" fill={avatar.skin} />
        <circle cx="20" cy="17" r="7.5" fill={avatar.skin} />
        {avatar.style === "long" ? (
          <path fill={avatar.hair} d="M12.5 16.5C12.5 10 16 8.5 20 8.5s7.5 1.5 7.5 8c-1.5-3.5-4.5-4.5-7.5-4.5s-6 1-7.5 4.5Z" />
        ) : (
          <Hair style={avatar.style} color={avatar.hair} />
        )}
      </g>
    </svg>
  );
}
