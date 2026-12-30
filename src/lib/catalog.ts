
import { readData } from "./store";
import type { Category, Faq, Post, Product, SiteConfig, TrackingConfig, AiConfig, Promotion } from "./types";
export const getSite = () => readData<SiteConfig>("site.json");
export const getTracking = () => readData<TrackingConfig>("tracking.json");
export const getAiConfig = () => readData<AiConfig>("ai.json");
export const getProducts = async () => (await readData<{products:Product[]}>("products.json")).products;
export const getCategories = async () => (await readData<{categories:Category[]}>("categories.json")).categories;
export const getPosts = async () => (await readData<{posts:Post[]}>("posts.json")).posts;
export const getFaqs = async () => (await readData<{faqs:Faq[]}>("faqs.json")).faqs;
export const getPromotions = async () => (await readData<{promotions:Promotion[]}>("promotions.json")).promotions;
export function affiliateUrl(product: Product, site: SiteConfig): string {
  if (!product.affiliateUrl || product.affiliateUrl.startsWith("#")) return product.affiliateUrl || "#";
  try {
    const url = new URL(product.affiliateUrl);
    const tag = site.amazonTags[site.defaultMarketplace];
    if (tag && url.hostname.includes("amazon.")) url.searchParams.set("tag", tag);
    return url.toString();
  } catch { return product.affiliateUrl; }
}
