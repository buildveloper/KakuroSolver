export interface Affiliate {
  id: string;
  kind: "book" | "app" | "course";
  title: string;
  byline: string;
  url: string;
}

/**
 * Affiliate registry. URLs are placeholders until real affiliate links are
 * issued — nothing here should be treated as a live commercial link.
 */
export const affiliates: Affiliate[] = [
  {
    id: "book-starter",
    kind: "book",
    title: "A beginner Kakuro collection",
    byline: "100 grids, 5×5 to 7×7, with full-grid solutions",
    // TODO: replace with your affiliate link
    url: "#replace-with-affiliate-link",
  },
  {
    id: "book-largeprint",
    kind: "book",
    title: "A large-print Kakuro volume",
    byline: "Room for pencil marks; easier on the eyes",
    // TODO: replace with your affiliate link
    url: "#replace-with-affiliate-link",
  },
  {
    id: "app-alternatives",
    kind: "app",
    title: "Kakuro apps for offline play",
    byline: "Useful when you have no connection",
    // TODO: replace with your affiliate link
    url: "#replace-with-affiliate-link",
  },
];
