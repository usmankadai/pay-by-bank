export type Bank = {
  id: string;
  name: string;
  icon: {
    // The two ends of the background gradient, light then dark.
    from: string;
    to: string;
    // The drawing, as an SVG path on a 48 by 48 grid.
    path: string;
  };
};
