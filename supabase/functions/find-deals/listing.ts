/** One real product listing from one store. */
export type Listing = {
  id: string;
  title: string;
  store: string;
  price: number;
  /** The store's own previous price, when it says the item is reduced. */
  wasPrice?: number;
  image: string;
  url: string;
};

/** Turns a SerpApi Google Shopping response into listings, dropping incomplete ones. */
export function toListings(response: any): Listing[] {
  const results = Array.isArray(response?.shopping_results) ? response.shopping_results : [];
  return results.flatMap((r: any): Listing[] => {
    const url = r.product_link ?? r.link;
    if (!r.title || !r.source || !r.thumbnail || !url || !(r.extracted_price > 0)) return [];
    // Used items would win every "lowest price" without being the same thing.
    if (r.second_hand_condition) return [];
    return [
      {
        id: String(r.product_id ?? url),
        title: r.title,
        store: r.source,
        price: r.extracted_price,
        ...(r.extracted_old_price > r.extracted_price && { wasPrice: r.extracted_old_price }),
        image: r.thumbnail,
        url,
      },
    ];
  });
}
