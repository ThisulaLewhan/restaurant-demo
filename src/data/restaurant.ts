export interface NavLink {
  label: string;
  href: string;
}

export interface MenuPreviewItem {
  id: string;
  name: string;
  category: "First Plates" | "Handmade Pasta" | "From the Grill" | "Sweet Finishes";
  description: string;
  note: string;
  price: string;
  image: string;
  aspect: "square" | "portrait";
}

export interface FullMenuEntry {
  name: string;
  description: string;
  price: string;
}

export interface FullMenuCategory {
  name: string;
  items: FullMenuEntry[];
}

export interface ExperiencePillar {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: "Cuisine" | "Atmosphere" | "Gatherings";
  image: string;
  alt: string;
  span: "featured" | "tall" | "wide" | "standard";
}

export interface RestaurantConfig {
  brand: {
    name: string;
    tagline: string;
    shortDescription: string;
    locationLabel: string;
  };
  navigation: {
    links: NavLink[];
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    eyebrow: string;
    headlineLines: [string, string, string];
    accentWordIndex: number;
    description: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    heroImage: string;
    heroImageAlt: string;
    highlights: {
      title: string;
      subtitle: string;
    }[];
  };
  story: {
    eyebrow: string;
    headline: string;
    paragraphs: string[];
    primaryImage: string;
    primaryImageAlt: string;
    secondaryImage: string;
    secondaryImageAlt: string;
    tertiaryImage: string;
    tertiaryImageAlt: string;
    pillars: string[];
  };
  menuShowcase: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    seasonBadge: string;
    featuredItems: MenuPreviewItem[];
    categories: {
      name: string;
      summary: string;
    }[];
    fullMenu: FullMenuCategory[];
    ctaLabel: string;
  };
  experience: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    items: ExperiencePillar[];
  };
  celebrations: {
    eyebrow: string;
    headline: string;
    description: string;
    primaryImage: string;
    primaryImageAlt: string;
    secondaryImage: string;
    secondaryImageAlt: string;
    ctaLabel: string;
    ctaHref: string;
  };
  gallery: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    items: GalleryItem[];
  };
  visit: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    valetNote: string;
    address: {
      line1: string;
      line2: string;
      mapsUrl: string;
    };
    phone: {
      display: string;
      href: string;
    };
    email: {
      display: string;
      href: string;
    };
    hours: {
      days: string;
      time: string;
    }[];
    socials: {
      platform: "Instagram" | "Facebook" | "MapPin";
      label: string;
      href: string;
    }[];
    directionsCta: string;
    contactCta: string;
  };
  footer: {
    note: string;
    copyrightOwner: string;
  };
}

/**
 * Centralized restaurant configuration for THE TERRACE.
 */
export const restaurantConfig: RestaurantConfig = {
  brand: {
    name: "THE TERRACE",
    tagline: "Open-Air & Evening Dining",
    shortDescription:
      "A contemporary dining destination shaped by warm hospitality, open-air evenings, and seasonal plates crafted with care.",
    locationLabel: "Open-Air Terrace & Dining Room · SoHo",
  },
  navigation: {
    links: [
      { label: "Home", href: "#home" },
      { label: "Our Story", href: "#story" },
      { label: "Menu", href: "#menu" },
      { label: "Experience", href: "#experience" },
      { label: "Gallery", href: "#gallery" },
      { label: "Visit Us", href: "#visit" },
    ],
    ctaLabel: "Discover the Menu",
    ctaHref: "#menu",
  },
  hero: {
    eyebrow: "Open-Air Terrace & Evening Dining",
    headlineLines: ["Where Every", "Meal Becomes", "a Moment."],
    accentWordIndex: 2,
    description:
      "Warm candlelight, unhurried hospitality, and thoughtfully composed plates—crafted to turn an ordinary evening into something worth lingering over.",
    primaryCta: {
      label: "Explore Our Menu",
      href: "#menu",
    },
    secondaryCta: {
      label: "Discover Our Space",
      href: "#story",
    },
    heroImage: "/images/dish-seafood.jpg",
    heroImageAlt:
      "Pan-seared Atlantic scallops with crimson chili-oil droplets and charred citrus on a matte dark obsidian ceramic plate",
    highlights: [
      {
        title: "Open-Air Terrace",
        subtitle: "Evening seating beneath warm ambient lighting",
      },
      {
        title: "Crafted Plates",
        subtitle: "Seasonal ingredients & composed presentation",
      },
      {
        title: "Shared Tables",
        subtitle: "Designed for unhurried conversation",
      },
    ],
  },
  story: {
    eyebrow: "Our Story",
    headline: "More Than a Place to Dine.",
    paragraphs: [
      "Designed around the warmth of shared tables and unhurried evenings, The Terrace brings together an inviting open-air setting and a calm, atmospheric dining room.",
      "From the glow of the stone counter to quiet corners beneath the terrace lights, every detail is shaped to let conversation, hospitality, and freshly prepared food take center stage.",
    ],
    primaryImage: "/images/terrace-evening.jpg",
    primaryImageAlt:
      "Candlelit open-air restaurant terrace at twilight with warm string lights and dark wood tables",
    secondaryImage: "/images/interior-counter.jpg",
    secondaryImageAlt:
      "Modern dark-toned restaurant interior featuring a monolithic stone bar counter and warm pendant lighting",
    tertiaryImage: "/images/table-setting.jpg",
    tertiaryImageAlt:
      "Intimate restaurant table setting with dark ceramic plates, glassware, and warm candlelight",
    pillars: [
      "Open-Air Terrace Seating",
      "Intimate Bar & Counter",
      "Warm Evening Atmosphere",
      "Thoughtful Table Hospitality",
    ],
  },
  menuShowcase: {
    eyebrow: "Seasonal Kitchen",
    headline: "Composed with Intention.",
    subheadline:
      "An evening menu shaped by coastal seafood, hand-rolled pasta, and open-fire cuts—prepared fresh for every service.",
    seasonBadge: "Autumn / Winter Evening Service · Fresh Daily",
    featuredItems: [
      {
        id: "pasta",
        name: "Hand-Rolled Truffle Tagliatelle",
        category: "Handmade Pasta",
        description:
          "Silky ribbon pasta folded with roasted wild mushrooms, shaved black truffle, and 24-month aged Parmigiano.",
        note: "Chef's Signature",
        price: "$34",
        image: "/images/dish-pasta.jpg",
        aspect: "square",
      },
      {
        id: "seafood",
        name: "Pan-Seared Atlantic Scallops",
        category: "First Plates",
        description:
          "Caramelized golden scallops finished with charred blood orange, crimson chili oil, and delicate sea greens.",
        note: "Coastal Selection",
        price: "$28",
        image: "/images/dish-seafood.jpg",
        aspect: "square",
      },
      {
        id: "grill",
        name: "Char-Seared Prime Striploin",
        category: "From the Grill",
        description:
          "Flame-rested dry-aged prime cut sliced with charred shallots, roasted garlic confit, and rosemary jus.",
        note: "Evening Grill",
        price: "$56",
        image: "/images/dish-grill.jpg",
        aspect: "square",
      },
      {
        id: "dessert",
        name: "Dark Ganache & Berry Tart",
        category: "Sweet Finishes",
        description:
          "Velvety 70% dark cocoa ganache layered with toasted Piedmont hazelnuts and macerated blackberries.",
        note: "Patisserie Finish",
        price: "$18",
        image: "/images/dish-dessert.jpg",
        aspect: "square",
      },
    ],
    categories: [
      {
        name: "First Plates & Small Shares",
        summary: "Light, vibrant starters built for passing across the table.",
      },
      {
        name: "Fire & Kitchen Mains",
        summary: "Hearty, richly finished plates anchored by careful technique.",
      },
      {
        name: "Artisanal Pastas & Bowls",
        summary: "Comforting textures layered with herbs, reductions, and warmth.",
      },
      {
        name: "Evening Desserts & Pours",
        summary: "Measured sweet finishes and pairings to close the night slowly.",
      },
    ],
    fullMenu: [
      {
        name: "First Plates & Small Shares",
        items: [
          {
            name: "Pan-Seared Atlantic Scallops",
            description: "Charred citrus, crimson chili oil, sea fennel",
            price: "$28",
          },
          {
            name: "Burrata & Roasted Fig",
            description: "Aged balsamic glaze, toasted sourdough, flaky sea salt",
            price: "$22",
          },
          {
            name: "Charred Octopus Carpaccio",
            description: "Preserved lemon, smoked paprika oil, pickled shallots",
            price: "$25",
          },
        ],
      },
      {
        name: "Artisanal Pastas",
        items: [
          {
            name: "Hand-Rolled Truffle Tagliatelle",
            description: "Wild chanterelles, shaved black truffle, aged Parmigiano",
            price: "$34",
          },
          {
            name: "Saffron Lobster Linguine",
            description: "Sweet cherry tomatoes, garlic confit, basil oil",
            price: "$42",
          },
        ],
      },
      {
        name: "From the Grill & Mains",
        items: [
          {
            name: "Char-Seared Prime Striploin",
            description: "Charred shallots, roasted garlic, rosemary jus",
            price: "$56",
          },
          {
            name: "Pan-Roasted Mediterranean Branzino",
            description: "Fennel pollen, olive tapenade, blistered tomatoes",
            price: "$44",
          },
        ],
      },
      {
        name: "Sweet Finishes",
        items: [
          {
            name: "Dark Ganache & Berry Tart",
            description: "Toasted hazelnuts, macerated berries, crème fraîche",
            price: "$18",
          },
          {
            name: "Espresso Mascarpone Tiramisu",
            description: "Savoiardi, dark cocoa dust, aged marsala",
            price: "$16",
          },
        ],
      },
    ],
    ctaLabel: "View Full Menu",
  },
  experience: {
    eyebrow: "The Dining Experience",
    headline: "Atmosphere Shaped for Every Evening.",
    subheadline:
      "Three distinct moods under one roof—each composed for comfort, warmth, and an unmistakable sense of place.",
    items: [
      {
        id: "terrace",
        eyebrow: "01 — Outdoors",
        title: "The Open-Air Terrace",
        description:
          "Step outside beneath warm evening lights and natural greenery. The terrace pairs crisp evening air with intimate candlelit tables built for relaxed conversation.",
        highlights: ["Evening string lighting", "Open-sky seating", "Relaxed pace"],
        image: "/images/terrace-evening.jpg",
        imageAlt: "Open-air candlelit dining terrace at dusk",
      },
      {
        id: "counter",
        eyebrow: "02 — Indoors",
        title: "The Dining Room & Counter",
        description:
          "Inside, dark architectural textures and soft amber pendants create an inviting retreat—whether seated at the bar counter or tucked into an intimate booth.",
        highlights: ["Monolithic stone counter", "Warm architectural glow", "Intimate booths"],
        image: "/images/interior-counter.jpg",
        imageAlt: "Dark restaurant interior and illuminated bar counter",
      },
      {
        id: "table",
        eyebrow: "03 — Detail",
        title: "Crafted Table Settings",
        description:
          "Tactile stoneware, warm brass accents, and freshly poured glassware set the tone before the first plate arrives—every detail considered without feeling formal.",
        highlights: ["Artisan stoneware", "Warm candlelight", "Unhurried service"],
        image: "/images/table-setting.jpg",
        imageAlt: "Close-up of dark stoneware table setting with wine glass and bread",
      },
    ],
  },
  celebrations: {
    eyebrow: "Gatherings & Celebrations",
    headline: "Good Food. Great Company. Memorable Moments.",
    description:
      "From milestone birthday dinners to long-overdue reunions around a shared table, The Terrace offers a warm setting where every toast feels personal.",
    primaryImage: "/images/celebration-toast.jpg",
    primaryImageAlt:
      "Friends raising wine glasses in a celebratory toast over dinner at a warmly lit table",
    secondaryImage: "/images/friends-dinner.jpg",
    secondaryImageAlt:
      "Friends sharing laughs and dinner over candlelight at a warm restaurant table",
    ctaLabel: "Plan Your Visit",
    ctaHref: "#visit",
  },
  gallery: {
    eyebrow: "Visual Portfolio",
    headline: "Inside the Frame.",
    subheadline:
      "Moments from the kitchen, the terrace, and the tables that bring people together.",
    items: [
      {
        id: "gal-terrace",
        title: "Twilight on the Terrace",
        caption: "Open-air tables lit softly as evening service begins.",
        category: "Atmosphere",
        image: "/images/terrace-evening.jpg",
        alt: "Candlelit open-air terrace dining space at dusk",
        span: "featured",
      },
      {
        id: "gal-hero",
        title: "Artisanal Tagliatelle",
        caption: "Handmade ribbon pasta with wild mushrooms and shaved truffle.",
        category: "Cuisine",
        image: "/images/dish-pasta.jpg",
        alt: "Handmade tagliatelle pasta with wild mushrooms and shaved truffle on matte black stoneware",
        span: "tall",
      },
      {
        id: "gal-toast",
        title: "Raised Glasses",
        caption: "Milestone evenings celebrated in warm company.",
        category: "Gatherings",
        image: "/images/celebration-toast.jpg",
        alt: "Friends clinking glasses over dinner in warm ambient lighting",
        span: "standard",
      },
      {
        id: "gal-grill",
        title: "Char & Shallot",
        caption: "Flame-seared cuts paired with roasted herbs.",
        category: "Cuisine",
        image: "/images/dish-grill.jpg",
        alt: "Sliced prime striploin steak with charred shallots and rosemary",
        span: "standard",
      },
      {
        id: "gal-dessert",
        title: "Dark Cocoa & Berry Tart",
        caption: "Velvety ganache finished with toasted hazelnuts.",
        category: "Cuisine",
        image: "/images/dish-dessert.jpg",
        alt: "Rich dark chocolate tart garnished with fresh berries and hazelnuts",
        span: "standard",
      },
      {
        id: "gal-interior",
        title: "The Stone Counter",
        caption: "Clean architectural lines and glowing evening hospitality.",
        category: "Atmosphere",
        image: "/images/interior-counter.jpg",
        alt: "Restaurant interior bar counter with warm pendant lamps",
        span: "wide",
      },
      {
        id: "gal-group",
        title: "Shared Tables",
        caption: "Warm conversation and evening pours around the table.",
        category: "Gatherings",
        image: "/images/friends-dinner.jpg",
        alt: "Friends sharing dinner, wine, and laughter by candlelight",
        span: "wide",
      },
      {
        id: "gal-seafood",
        title: "Coastal Sear",
        caption: "Delicate textures balanced with vibrant citrus and spice.",
        category: "Cuisine",
        image: "/images/dish-seafood.jpg",
        alt: "Pan-seared sea scallops with crimson oil on dark obsidian ceramic",
        span: "standard",
      },
      {
        id: "gal-table",
        title: "Before First Pour",
        caption: "Tactile stoneware and candlelight welcoming each guest.",
        category: "Atmosphere",
        image: "/images/table-setting.jpg",
        alt: "Restaurant table setting with stoneware plate and wine glass",
        span: "standard",
      },
    ],
  },
  visit: {
    eyebrow: "Visit Us",
    headline: "Find Your Table.",
    subheadline:
      "Join us for evening service in the dining room or beneath the open-air terrace lights. Walk-ins welcome at the stone counter.",
    valetNote: "Complimentary evening valet available Thursday through Sunday from 5:30 PM.",
    address: {
      line1: "428 Mercer Street, Suite 2B",
      line2: "SoHo, New York, NY 10013",
      mapsUrl: "https://maps.google.com/?q=428+Mercer+Street+New+York+NY",
    },
    phone: {
      display: "+1 (212) 555-0194",
      href: "tel:+12125550194",
    },
    email: {
      display: "reservations@theterracedining.com",
      href: "mailto:reservations@theterracedining.com",
    },
    hours: [
      { days: "Tuesday – Thursday", time: "5:00 PM – 10:30 PM" },
      { days: "Friday – Sunday", time: "5:00 PM – 11:30 PM" },
      { days: "Monday", time: "Closed" },
    ],
    socials: [
      { platform: "Instagram", label: "Instagram", href: "https://instagram.com" },
      { platform: "Facebook", label: "Facebook", href: "https://facebook.com" },
      { platform: "MapPin", label: "Directions", href: "https://maps.google.com/?q=428+Mercer+Street+New+York+NY" },
    ],
    directionsCta: "Get Directions",
    contactCta: "Contact Us",
  },
  footer: {
    note: "SoHo, New York · Open-Air Terrace & Evening Dining",
    copyrightOwner: "THE TERRACE",
  },
};
