/**
 * Content for the interactive menu book.
 *
 * Every dish, description and price below is DEMO content, not a verified
 * restaurant offering. Replace the items in this file with the real menu;
 * the book layout reads everything from here.
 */

export interface BookDish {
  name: string;
  /** Keep to one short line (about 46 characters) so pages stay balanced. */
  description: string;
  price: string;
}

export interface BookPhoto {
  /** Transparent plate cut-out (PNG with alpha), shown directly on the page. */
  src: string;
  alt: string;
}

export interface DishPageData {
  kind: "dishes";
  id: string;
  /** Plain part of the title and the part set in italic crimson. */
  title: [string, string];
  intro?: string;
  photo?: BookPhoto;
  photoPosition?: "top" | "bottom";
  items: BookDish[];
}

export interface BeverageGroup {
  title: string;
  items: { name: string; price: string }[];
}

export interface BeveragePageData {
  kind: "beverages";
  id: string;
  title: [string, string];
  intro?: string;
  groups: BeverageGroup[];
}

export type BookPageData = DishPageData | BeveragePageData;

export const menuBook = {
  cover: {
    brand: "The Terrace",
    title: "The Menu",
  },
  /** Inner pages in reading order: pages 1 to 8, shown as spreads (1-2, 3-4, 5-6, 7-8). */
  pages: [
    {
      kind: "dishes",
      id: "starters",
      title: ["Starters", ""],
      intro: "Small plates to share while the table settles.",
      items: [
        {
          name: "Crispy Calamari",
          description: "Rice-flour crust, curry leaf, lime mayo",
          price: "Rs. 1,950/-",
        },
        {
          name: "Hot Butter Cuttlefish",
          description: "Wok-tossed, green chilli, spring onion",
          price: "Rs. 2,250/-",
        },
        {
          name: "Chicken Satay",
          description: "Charcoal-grilled, peanut and coconut sauce",
          price: "Rs. 1,750/-",
        },
        {
          name: "Vegetable Spring Rolls",
          description: "Cabbage, carrot, sweet chilli dip",
          price: "Rs. 1,250/-",
        },
      ],
    },
    {
      kind: "dishes",
      id: "small-plates",
      title: ["Small ", "Plates"],
      photo: {
        src: "/images/menu-seafood.png",
        alt: "Seared scallops with chilli oil, charred lime and sea greens on a dark plate",
      },
      photoPosition: "top",
      items: [
        {
          name: "Seared Scallops",
          description: "Chilli oil, charred lime, sea greens",
          price: "Rs. 3,850/-",
        },
        {
          name: "Fish Cutlets",
          description: "Spiced tuna and potato, crisp crumb",
          price: "Rs. 950/-",
        },
        {
          name: "Devilled Prawns",
          description: "Sweet-hot sauce, onion, capsicum",
          price: "Rs. 2,950/-",
        },
      ],
    },
    {
      kind: "dishes",
      id: "fried-rice",
      title: ["Fried ", "Rice"],
      photo: {
        src: "/images/rice.png",
        alt: "Wok-seared chicken fried rice on a matte black plate",
      },
      photoPosition: "top",
      items: [
        {
          name: "Chicken Fried Rice",
          description: "Egg, spring onion, white pepper",
          price: "Rs. 2,150/-",
        },
        {
          name: "Seafood Fried Rice",
          description: "Prawn, cuttlefish, garlic, scallion",
          price: "Rs. 2,950/-",
        },
        {
          name: "Mixed Fried Rice",
          description: "Chicken, prawn, egg, fresh vegetables",
          price: "Rs. 3,200/-",
        },
        {
          name: "Vegetable Fried Rice",
          description: "Carrot, beans, leek, toasted sesame",
          price: "Rs. 1,850/-",
        },
      ],
    },
    {
      kind: "dishes",
      id: "kottu",
      title: ["Kottu ", "Roti"],
      photo: {
        src: "/images/kottu.png",
        alt: "Chicken kottu roti on a matte black plate",
      },
      photoPosition: "bottom",
      items: [
        {
          name: "Chicken Kottu",
          description: "Chopped roti, egg, leek, curry sauce",
          price: "Rs. 2,250/-",
        },
        {
          name: "Cheese Kottu",
          description: "Melted cheese, chilli, spring onion",
          price: "Rs. 2,450/-",
        },
        {
          name: "Seafood Kottu",
          description: "Prawn and cuttlefish, garlic, pepper",
          price: "Rs. 3,100/-",
        },
        {
          name: "Mixed Kottu",
          description: "Chicken, prawn, egg, cheese on request",
          price: "Rs. 3,400/-",
        },
      ],
    },
    {
      kind: "dishes",
      id: "noodles",
      title: ["Noodles", ""],
      photo: {
        src: "/images/noodles.png",
        alt: "Wok-tossed chicken noodles with vegetables on a matte black plate",
      },
      photoPosition: "bottom",
      items: [
        {
          name: "Chicken Noodles",
          description: "Egg noodles, cabbage, carrot, scallion",
          price: "Rs. 2,150/-",
        },
        {
          name: "Seafood Noodles",
          description: "Prawn, cuttlefish, garlic, soy",
          price: "Rs. 2,950/-",
        },
        {
          name: "Mixed Noodles",
          description: "Chicken, prawn, egg, crisp vegetables",
          price: "Rs. 3,200/-",
        },
        {
          name: "Vegetable Noodles",
          description: "Mushroom, beans, ginger, sesame",
          price: "Rs. 1,850/-",
        },
      ],
    },
    {
      kind: "dishes",
      id: "specials",
      title: ["Chef’s ", "Specials"],
      photo: {
        src: "/images/menu-grill.png",
        alt: "Sliced pepper-crusted beef with charred shallots, garlic and rosemary",
      },
      photoPosition: "top",
      items: [
        {
          name: "Black Pepper Beef",
          description: "Ceylon pepper, charred shallot, jus",
          price: "Rs. 6,500/-",
        },
        {
          name: "Jaffna-Style Crab Curry",
          description: "Whole crab, roasted spice, coconut milk",
          price: "Rs. 8,900/-",
        },
        {
          name: "Lamb Chops",
          description: "Garlic, roasted curry powder, mint",
          price: "Rs. 7,800/-",
        },
      ],
    },
    {
      kind: "dishes",
      id: "desserts",
      title: ["Desserts", ""],
      photo: {
        src: "/images/menu-dessert-tart.png",
        alt: "Dark chocolate tart with fresh berries, mint and hazelnuts",
      },
      photoPosition: "top",
      items: [
        {
          name: "Watalappan",
          description: "Coconut custard, jaggery, cardamom",
          price: "Rs. 950/-",
        },
        {
          name: "Dark Chocolate Tart",
          description: "Berries, toasted hazelnut",
          price: "Rs. 1,650/-",
        },
        {
          name: "Curd and Treacle",
          description: "Buffalo curd, kithul treacle",
          price: "Rs. 850/-",
        },
        {
          name: "Coconut Ice Cream",
          description: "Two scoops, palm sugar crumble",
          price: "Rs. 950/-",
        },
      ],
    },
    {
      kind: "beverages",
      id: "beverages",
      title: ["Beverages", ""],
      groups: [
        {
          title: "Fresh Juices",
          items: [
            { name: "Watermelon", price: "Rs. 750/-" },
            { name: "Pineapple and Mint", price: "Rs. 850/-" },
            { name: "Wood Apple", price: "Rs. 850/-" },
          ],
        },
        {
          title: "Mocktails",
          items: [
            { name: "Ginger Beer Cooler", price: "Rs. 1,250/-" },
            { name: "Passion Fruit Fizz", price: "Rs. 1,350/-" },
            { name: "Lime and Basil Soda", price: "Rs. 1,150/-" },
          ],
        },
        {
          title: "Tea and Coffee",
          items: [
            { name: "Ceylon Black Tea", price: "Rs. 650/-" },
            { name: "Milk Tea", price: "Rs. 750/-" },
            { name: "Espresso", price: "Rs. 850/-" },
            { name: "Cappuccino", price: "Rs. 1,100/-" },
          ],
        },
      ],
    },
  ] as BookPageData[],
  back: {
    message: "Thank you for dining with us.",
    /** Reservations line printed on the back cover. */
    phone: "+94 11 234 5678",
  },
};
