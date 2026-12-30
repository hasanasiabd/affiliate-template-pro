
export type Role="owner"|"developer"|"viewer";
export interface Product{ id:string; slug:string; title:string; brand:string; category:string; tagline:string; price:string; priceUpdatedDate:string; affiliateUrl:string; rating:number; badge?:string; image:string; imageAlt:string; hue:number; quickVerdict:string; buyIf:string[]; skipIf:string[]; testingSummary:string; pros:string[]; cons:string[]; review:string[]; specs:{label:string;value:string;benefit?:string}[]; alternatives:{name:string;priceRange:string;bestFor:string;url:string}[]; faqs:{q:string;a:string}[]; publishedAt:string; demo?:boolean }
export interface Category{ id:string; name:string; slug:string; description:string; icon:string }
export interface Post{ id:string; slug:string; title:string; excerpt:string; category:string; readTime:string; publishedAt:string; updatedAt:string; keyTakeaways:string[]; sections:{heading:string;content:string;recommendedProductSlug?:string}[]; hue:number }
export interface Faq{ id:string; q:string; a:string }
export interface Promotion{ id:string; title:string; description:string; url:string; keywords:string; active:boolean }
export interface SiteConfig{ siteName:string; logoText:string; tagline:string; description:string; siteUrl:string; niche:string; contactEmail:string; disclosure:string; brandColor:string; author:{name:string;role:string;bio:string}; amazonTags:Record<string,string>; defaultMarketplace:string; setupComplete:boolean; customCss:string; customJs:string }
export interface TrackingConfig{ ga4Id:string; metaPixelId:string; clarityId:string; googleVerification:string; bingVerification:string }
export interface AiConfig{ enabled:boolean; agentName:string; welcome:string; provider:string; model:string; baseUrl:string; quickPrompts:string[]; maxPerMinute:number; maxInput:number; rules:string }
export interface GithubConfig{ owner:string; repo:string; branch:string }
export interface AdminUser{ id:string; username:string; role:Role; passwordHash:string; createdAt:string }
export interface Stats{ views:Record<string,number>; clicks:Record<string,number>; totalViews:number; totalClicks:number; updatedAt:string }
