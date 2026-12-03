export interface Affiliate {
  id: string;
  kind: "app" | "course";
  title: string;
  byline: string;
  url: string;
}

/**
 * Affiliate registry.
 *
 * Only digital items belong here. Paddle is the merchant of record and cannot
 * support physical goods, so book listings — even as recommendations — make the
 * domain look like it sells physical products and fail domain review. Kind is
 * deliberately narrowed to app/course for the same reason.
 *
 * URLs are placeholders until real affiliate links are issued; nothing here
 * should be treated as a live commercial link. Rendering is gated behind
 * NEXT_PUBLIC_AFFILIATES_ENABLED, which is off by default.
 */
export const affiliates: Affiliate[] = [
  {
    id: "app-alternatives",
    kind: "app",
    title: "Kakuro apps for offline play",
    byline: "Useful when you have no connection",
    // TODO: replace with your affiliate link
    url: "#replace-with-affiliate-link",
  },
];
