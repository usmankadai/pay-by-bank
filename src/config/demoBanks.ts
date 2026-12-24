import type { Bank } from "@/payments/bank";

// Made-up banks with made-up icons. Never add a real bank's name or logo here.
export const demoBanks: Bank[] = [
  {
    id: "alder-bank",
    name: "Alder Bank",
    icon: {
      from: "#3fa765",
      to: "#1d6b3c",
      path: "M24 38V22M24 30c-9 0-13-6-13-16 9 0 13 5 13 12M24 26c0-9 4-15 13-16 0 10-4 16-13 16",
    },
  },
  {
    id: "beacon",
    name: "Beacon",
    icon: {
      from: "#f0803c",
      to: "#b03d0c",
      path: "M20 38l2-18h4l2 18ZM19 20h10M21 20v-6h6v6M15 17 8 14M33 17l7-3M15 13l-5-5M33 13l5-5",
    },
  },
  {
    id: "castlegate",
    name: "Castlegate",
    icon: {
      from: "#8a63d2",
      to: "#4f2f91",
      path: "M11 38V13h5v4h5v-4h6v4h5v-4h5v25H28v-8a4 4 0 0 0-8 0v8Z",
    },
  },
  {
    id: "harbour-bank",
    name: "Harbour Bank",
    icon: {
      from: "#3d8fe0",
      to: "#14509a",
      path: "M24 15v23M18 21h12M11 27c0 7 6 11 13 11s13-4 13-11M24 15a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7",
    },
  },
  {
    id: "kestrel-bank",
    name: "Kestrel Bank",
    icon: {
      from: "#d4487f",
      to: "#861d4a",
      path: "M8 17c8 0 12 3 16 9 4-6 8-9 16-9-3 8-8 11-13 12l-3 9-3-9c-5-1-10-4-13-12Z",
    },
  },
  {
    id: "northwold",
    name: "Northwold",
    icon: {
      from: "#64788f",
      to: "#2c3a4b",
      path: "M24 8l5 13 11 3-11 3-5 13-5-13-11-3 11-3Z",
    },
  },
];
