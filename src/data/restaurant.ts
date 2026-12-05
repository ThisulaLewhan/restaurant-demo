export interface NavLink {
  label: string;
  href: string;
}

export interface SignatureDish {
  id: string;
  index: string;
  name: string;
  description: string;
  ingredients: string[];
  plateImage: string;
  plateAlt: string;
  ingredientsImage: string;
}

export interface ExperiencePillar {
  id: string;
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
  category: "Atmosphere" | "Gatherings";
  image: string;
  alt: string;
  span: "featured" | "tall" | "wide" | "standard";
}

export interface Review {
  name: string;
  /** Illustrated avatar: skin tone, hair colour and hair style. */
  avatar: { skin: string; hair: string; style: "short" | "long" | "bun" | "curly" };
  /** Relative date as Google shows it, e.g. "2 weeks ago". */
  date: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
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
    headlineLines: string[];
    accentWordIndex: number;
    description: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    highlights: {
      title: string;
      subtitle: string;
    }[];
  };
  signatures: {
    headline: string;
    items: SignatureDish[];
  };
  menuShowcase: {
    headline: string;
    subheadline: string;
  };
  experience: {
    headline: string;
    items: ExperiencePillar[];
  };
  celebrations: {
    headline: string;
    description: string;
    secondaryImage: string;
    secondaryImageAlt: string;
    ctaLabel: string;
    ctaHref: string;
  };
  gallery: {
    headline: string;
    items: GalleryItem[];
  };
  reviews: {
    rating: number;
    count: number;
    items: Review[];
  };
  visit: {
    headline: string;
    subheadline: string;
    address: {
      line1: string;
      line2: string;
      mapsUrl: string;
      /** Streets named on the illustrated map. */
      mapStreets: { main: string; cross: string; side: string };
    };
    delivery: {
      platform: "Uber Eats" | "PickMe Food";
      href: string;
    }[];
    phone: {
      display: string;
      href: string;
    };
    email: {
      display: string;
      href: string;
    };
    socials: {
      platform: "Instagram" | "Facebook" | "MapPin";
      label: string;
      href: string;
    }[];
    directionsCta: string;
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
    locationLabel: "Open-Air Terrace & Dining Room",
  },
  navigation: {
    links: [
      { label: "Home", href: "#home" },
      { label: "Signatures", href: "#signatures" },
      { label: "Menu", href: "#menu" },
      { label: "Our Space", href: "#experience" },
      { label: "Gallery", href: "#gallery" },
      { label: "Contact Us", href: "#contact" },
    ],
    ctaLabel: "Reserve Table",
    ctaHref: "#contact",
  },
  hero: {
    eyebrow: "Open-Air Terrace & Evening Dining",
    headlineLines: ["Where Every Meal", "Becomes a Moment."],
    accentWordIndex: 1,
    description:
      "Warm candlelight, unhurried hospitality, and thoughtfully composed plates, crafted to turn an ordinary evening into something worth lingering over.",
    primaryCta: {
      label: "View Menu",
      href: "#menu",
    },
    secondaryCta: {
      label: "Reserve Table",
      href: "#contact",
    },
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
  signatures: {
    headline: "Signature Plates",
    items: [
      {
        id: "rice",
        index: "01",
        name: "Wok-Seared Fried Rice",
        description:
          "Fragrant rice charred at the edges, folded with golden chicken, scrambled egg, red onion, carrot, and spring onion.",
        ingredients: ["Fried rice", "Golden chicken", "Scrambled egg", "Red onion", "Spring onion"],
        plateImage: "/images/rice.png",
        plateAlt: "Wok-seared chicken fried rice on a matte black ceramic plate",
        ingredientsImage: "/images/FriedRice-Ingredients.png",
      },
      {
        id: "noodles",
        index: "02",
        name: "Wok-Tossed Noodles",
        description:
          "Springy noodles seared in a smoking wok with chicken, soft egg, cabbage, and julienned carrot, finished with fresh scallion.",
        ingredients: ["Egg noodles", "Seared chicken", "Soft egg", "Carrot", "Scallion"],
        plateImage: "/images/noodles.png",
        plateAlt: "Wok-tossed chicken noodles with vegetables on a matte black ceramic plate",
        ingredientsImage: "/images/Noodle-Ingredients.png",
      },
      {
        id: "kottu",
        index: "03",
        name: "Chicken Kottu",
        description:
          "Ribbons of chopped roti worked on the griddle with spiced chicken, crisp cabbage, carrot, scallion, and a bite of green chilli.",
        ingredients: ["Chopped roti", "Spiced chicken", "Cabbage", "Carrot", "Green chilli"],
        plateImage: "/images/kottu.png",
        plateAlt: "Spiced chicken kottu roti on a matte black ceramic plate",
        ingredientsImage: "/images/Kottu-Ingredient.png",
      },
    ],
  },
  menuShowcase: {
    headline: "The Menu",
    subheadline: "Kottu, fried rice, noodles, seafood small plates and Sri Lankan desserts.",
  },
  experience: {
    headline: "Where You’ll Dine",
    items: [
      {
        id: "terrace",
        title: "The Open-Air Terrace",
        description:
          "Step outside beneath warm evening lights and natural greenery. The terrace pairs crisp evening air with intimate candlelit tables built for relaxed conversation.",
        highlights: ["Evening string lighting", "Open-sky seating", "Relaxed pace"],
        image: "/images/terrace-evening.jpg",
        imageAlt: "Open-air candlelit dining terrace at dusk",
      },
      {
        id: "counter",
        title: "The Dining Room & Counter",
        description:
          "Inside, dark architectural textures and soft amber pendants create an inviting retreat, whether seated at the bar counter or tucked into an intimate booth.",
        highlights: ["Monolithic stone counter", "Warm architectural glow", "Intimate booths"],
        image: "/images/interior-counter.jpg",
        imageAlt: "Dark restaurant interior and illuminated bar counter",
      },
      {
        id: "table",
        title: "Crafted Table Settings",
        description:
          "Tactile stoneware, warm brass accents, and freshly poured glassware set the tone before the first plate arrives, every detail considered without feeling formal.",
        highlights: ["Artisan stoneware", "Warm candlelight", "Unhurried service"],
        image: "/images/table-setting.jpg",
        imageAlt: "Close-up of dark stoneware table setting with wine glass and bread",
      },
    ],
  },
  celebrations: {
    headline: "Celebrate at The Terrace.",
    description:
      "From birthday dinners to long, overdue reunions, The Terrace is a warm setting for gathering around a shared table.",
    secondaryImage: "/images/friends-dinner.jpg",
    secondaryImageAlt:
      "Friends sharing laughs and dinner over candlelight at a warm restaurant table",
    ctaLabel: "Plan Your Visit",
    ctaHref: "#contact",
  },
  gallery: {
    headline: "Gallery",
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
        id: "gal-toast",
        title: "Raised Glasses",
        caption: "Milestone evenings celebrated in warm company.",
        category: "Gatherings",
        image: "/images/celebration-toast.jpg",
        alt: "Friends clinking glasses over dinner in warm ambient lighting",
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
  // Sample reviews for this demo site, not real guests. Replace with real
  // Google reviews (or remove the section) before the site goes live.
  reviews: {
    rating: 4.9,
    count: 312,
    items: [
      {
        name: "Dilini Perera",
        avatar: { skin: "#C68B63", hair: "#1E1513", style: "long" },
        date: "2 weeks ago",
        rating: 5,
        text: "Lovely evening on the terrace. The kottu was full of flavour and the staff checked on us without hovering. Already planning our next visit.",
      },
      {
        name: "Ashan Fernando",
        avatar: { skin: "#A8714E", hair: "#141010", style: "short" },
        date: "a month ago",
        rating: 5,
        text: "Booked for my parents' anniversary and they made it feel special. Great food, warm lighting and a calm atmosphere for a Colombo dinner.",
      },
      {
        name: "Emma Walsh",
        avatar: { skin: "#EBC3A4", hair: "#9A6A3A", style: "bun" },
        date: "3 weeks ago",
        rating: 5,
        text: "One of the best meals of our Sri Lanka trip. The fried rice and the noodles were spot on, and the wine pairing suggestion was perfect.",
      },
      {
        name: "Nadeesha Jayawardena",
        avatar: { skin: "#B97C57", hair: "#20160F", style: "curly" },
        date: "2 months ago",
        rating: 5,
        text: "Beautiful space and very friendly service. Portions are generous and everything came out hot. The open-air seating is lovely at night.",
      },
      {
        name: "Ravi Gunasekara",
        avatar: { skin: "#9C6446", hair: "#2A2220", style: "short" },
        date: "a week ago",
        rating: 5,
        text: "Came with a group of eight and the team handled it smoothly. Good music, good food, no rush. Highly recommend booking ahead on weekends.",
      },
    ],
  },
  visit: {
    headline: "Find Your Table.",
    subheadline:
      "Evening service in the dining room and on the terrace. Walk-ins are welcome at the stone counter.",
    address: {
      line1: "No. 18, Horton Place",
      line2: "Colombo 07, Sri Lanka",
      mapsUrl: "https://maps.google.com/?q=Horton+Place+Colombo+7+Sri+Lanka",
      mapStreets: { main: "Horton Place", cross: "Ward Place", side: "Barnes Place" },
    },
    // Replace with the restaurant's own store links on each app.
    delivery: [
      { platform: "Uber Eats", href: "https://www.ubereats.com/lk" },
      { platform: "PickMe Food", href: "https://pickme.lk" },
    ],
    phone: {
      display: "+94 11 234 5678",
      href: "tel:+94112345678",
    },
    email: {
      display: "reservations@theterracedining.com",
      href: "mailto:reservations@theterracedining.com",
    },
    socials: [
      { platform: "Instagram", label: "Instagram", href: "https://instagram.com" },
      { platform: "Facebook", label: "Facebook", href: "https://facebook.com" },
      { platform: "MapPin", label: "Directions", href: "https://maps.google.com/?q=Horton+Place+Colombo+7+Sri+Lanka" },
    ],
    directionsCta: "Get Directions",
  },
  footer: {
    note: "Open-air and evening dining in Colombo 07.",
    copyrightOwner: "THE TERRACE",
  },
};
