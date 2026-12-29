/**
 * What ships in v1. Anything here that is false is out of the tab bar and
 * redirects to Today; the screens themselves stay in the code.
 */

/**
 * The FYP: clothes from different stores, and real prices in the Scan tab.
 * Turn on once find-deals is deployed with a SERPAPI_KEY; without one it can
 * only show an error. Before shipping it, add the search provider to the privacy
 * policy and retake the store age-rating questions.
 */
export const SHOW_SHOP_FEED = false;

/**
 * Flixnder still swipes through five made-up items (src/data/mockDeals.ts).
 * Leave off until it uses real listings: app review rejects placeholder content,
 * and the items carry real store names next to invented prices.
 */
export const SHOW_FLIXNDER = false;
