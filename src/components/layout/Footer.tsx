import { restaurantConfig } from "@/data/restaurant";
import { SocialIcon } from "@/components/ui/SocialIcons";

/**
 * Minimal dark editorial footer keeping structure focused on brand,
 * anchor navigation, contact overview, and copyright.
 */
export function Footer() {
  const { brand, navigation, visit, footer } = restaurantConfig;

  return (
    <footer className="border-t border-white/10 bg-[#101010] py-16 text-sm text-[#A9A19C]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <a
              href="#home"
              className="inline-block font-serif text-2xl font-semibold tracking-[0.18em] text-[#F5F0EC] transition-colors hover:text-[#E04448]"
            >
              {brand.name}
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A9A19C]">
              {brand.shortDescription}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {visit.socials.map((social) => (
                <a
                  key={social.platform}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#191717] text-[#A9A19C] transition-colors hover:border-[#B32632] hover:text-[#F5F0EC]"
                >
                  <SocialIcon platform={social.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F5F0EC]">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5">
              {navigation.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#E04448]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Summary */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F5F0EC]">
              Visit &amp; Inquiries
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <p>{visit.address.line1}</p>
              <p>{visit.address.line2}</p>
              <p className="pt-1">
                <a
                  href={visit.phone.href}
                  className="text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                >
                  {visit.phone.display}
                </a>
              </p>
              <p>
                <a
                  href={visit.email.href}
                  className="transition-colors hover:text-[#F5F0EC]"
                >
                  {visit.email.display}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#A9A19C]/80 sm:flex-row sm:items-center">
          <p>© {footer.copyrightOwner}. All rights reserved.</p>
          <p>{footer.note}</p>
        </div>
      </div>
    </footer>
  );
}
