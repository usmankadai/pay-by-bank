export type Product = {
  id: string;
  name: string;
  description: string;
  pricePence: number;
  // The same photo with the lamp lit, dim and off. The lamp must not move between
  // them, because one fades into the next.
  images: { on: string; dim: string; off: string };
  imageAlt: string;
};

export const walnutDeskLamp: Product = {
  id: "walnut-desk-lamp",
  name: "Walnut desk lamp",
  description: "Solid walnut arm, brass joints and a warm light for late evenings.",
  pricePence: 6400,
  images: {
    on: "/products/walnut-desk-lamp/lamp-on.jpg",
    dim: "/products/walnut-desk-lamp/lamp-dim.jpg",
    off: "/products/walnut-desk-lamp/lamp-off.jpg",
  },
  imageAlt: "Desk lamp with a walnut arm and a pale grey shade, beside two books and a cup",
};
