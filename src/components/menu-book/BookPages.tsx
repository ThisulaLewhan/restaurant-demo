import Image from "next/image";
import { restaurantConfig } from "@/data/restaurant";
import {
  menuBook,
  type BeveragePageData,
  type BookPageData,
  type DishPageData,
} from "@/data/menu-book";

/**
 * Page markup for the menu book. Every page is a plain `[data-page]` element
 * that the page-flip engine adopts. All pages are `data-density="hard"`: the
 * menu is a set of rigid boards, so leaves swing rather than curl.
 */

const PHOTO_SIZES = "(min-width: 640px) 420px, 80vw";

function folio(number: number) {
  return String(number).padStart(2, "0");
}

/** Foil-stamped roundel with the lotus mark, on both covers. `id` keeps each gradient unique. */
function Medallion({ id }: { id: string }) {
  return (
    <svg className="mb-medallion" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7e9d6" />
          <stop offset="0.45" stopColor="#dcb88f" />
          <stop offset="0.6" stopColor="#a97a52" />
          <stop offset="1" stopColor="#ecd3b2" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`}>
        <circle cx="40" cy="40" r="38" strokeWidth="1.2" />
        <circle cx="40" cy="40" r="34.5" strokeWidth="0.6" strokeOpacity="0.7" />
        <g strokeWidth="0.9" transform="translate(18 26) scale(0.92)">
          <path d="M24 2c4 6 4 14 0 21-4-7-4-15 0-21Z" />
          <path d="M24 23c-6-2-11-8-12-16 5 2 10 7 12 16Z" />
          <path d="M24 23c6-2 11-8 12-16-5 2-10 7-12 16Z" />
          <path d="M24 23c-8 1-16-2-21-9 7 0 15 3 21 9Z" />
          <path d="M24 23c8 1 16-2 21-9-7 0-15 3-21 9Z" />
          <path d="M10 26h28" strokeOpacity="0.7" />
        </g>
      </g>
    </svg>
  );
}

/** Rule with a centred diamond. */
function Ornament() {
  return (
    <svg className="mb-ornament" viewBox="0 0 120 8" fill="none" aria-hidden="true">
      <path d="M0 4h50M70 4h50" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.7" />
      <path d="M60 0.5 63.5 4 60 7.5 56.5 4Z" fill="currentColor" />
      <circle cx="52" cy="4" r="0.9" fill="currentColor" />
      <circle cx="68" cy="4" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function CoverFront() {
  const { cover } = menuBook;
  return (
    <div data-page data-density="hard" className="mb-page">
      <div className="mb-sheet mb-cover">
        <span className="mb-frame" aria-hidden="true" />
        <div className="mb-body">
          <Medallion id="mb-foil-front" />
          <p className="mb-cover-brand">{cover.brand}</p>
          <p className="mb-cover-title mb-foil">{cover.title}</p>
          <Ornament />
        </div>
      </div>
    </div>
  );
}

export function CoverBack() {
  const { back } = menuBook;
  const { visit, brand } = restaurantConfig;
  return (
    <div data-page data-density="hard" className="mb-page">
      <div className="mb-sheet mb-cover mb-back">
        <span className="mb-frame" aria-hidden="true" />
        <div className="mb-body">
          <Medallion id="mb-foil-back" />
          <p className="mb-back-brand mb-foil">{brand.name}</p>
          <p className="mb-back-tagline">{brand.tagline}</p>
          <Ornament />
          <p className="mb-back-message">{back.message}</p>
          <div className="mb-back-contact">
            <span>{visit.address.line1}</span>
            <span>{visit.address.line2}</span>
            <span>{back.phone}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageTitle({ title }: { title: [string, string] }) {
  return (
    <h3 className="mb-title">
      {title[0]}
      {title[1] && <em>{title[1]}</em>}
    </h3>
  );
}

function DishPage({ page, number }: { page: DishPageData; number: number }) {
  const position = page.photoPosition ?? "top";
  const photo = page.photo && (
    <div
      className={`mb-photo mb-photo--${position}`}
    >
      <Image
        src={page.photo.src}
        alt={page.photo.alt}
        fill
        sizes={PHOTO_SIZES}
        draggable={false}
        className="object-contain"
      />
    </div>
  );

  return (
    <div data-page data-density="hard" className="mb-page">
      <div className="mb-sheet mb-paper">
        <div className="mb-body">
          <PageTitle title={page.title} />
          {page.intro && <p className="mb-intro">{page.intro}</p>}
          {position === "top" && photo}
          <ul className={`mb-items${page.photo ? "" : " mb-items--roomy"}`}>
            {page.items.map((dish) => (
              <li key={dish.name}>
                <div className="mb-item-head">
                  <span className="mb-name">{dish.name}</span>
                  <span className="mb-price">{dish.price}</span>
                </div>
                <p className="mb-desc">{dish.description}</p>
              </li>
            ))}
          </ul>
          {position === "bottom" && photo}
        </div>
        <span className="mb-folio">{folio(number)}</span>
      </div>
    </div>
  );
}

function BeveragePage({ page, number }: { page: BeveragePageData; number: number }) {
  return (
    <div data-page data-density="hard" className="mb-page">
      <div className="mb-sheet mb-paper">
        <div className="mb-body">
          <PageTitle title={page.title} />
          {page.intro && <p className="mb-intro">{page.intro}</p>}
          <div className="mb-groups">
            {page.groups.map((group) => (
              <section key={group.title}>
                <h4 className="mb-group-title">{group.title}</h4>
                <ul className="mb-group-list">
                  {group.items.map((item) => (
                    <li key={item.name} className="mb-group-row">
                      <span>{item.name}</span>
                      <span>{item.price}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
        <span className="mb-folio">{folio(number)}</span>
      </div>
    </div>
  );
}

export function BookPage({ page, number }: { page: BookPageData; number: number }) {
  return page.kind === "dishes" ? (
    <DishPage page={page} number={number} />
  ) : (
    <BeveragePage page={page} number={number} />
  );
}
