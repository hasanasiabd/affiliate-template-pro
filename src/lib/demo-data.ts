// Snapshot of the bundled demo content, generated from data/*.json at build time.
// Used only by POST /api/admin/reset-demo. Demo products use '#demo-link' and demo prices;
// replace them with real, tested products and your own affiliate links before going live.
import type { Category, Faq, Post, Product } from "./types";

export const demoProducts: Product[] = [
  {
    "id": "demo-1",
    "slug": "aurora-ergo-mouse-pro",
    "title": "Aurora Ergo Mouse Pro",
    "brand": "Aurora",
    "category": "mouse",
    "tagline": "A tall, relaxed grip for people whose wrist aches by 4pm.",
    "price": "$79.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.8,
    "badge": "Editor's choice",
    "image": "",
    "imageAlt": "Aurora Ergo Mouse Pro",
    "hue": 168,
    "quickVerdict": "Demo verdict: Aurora Ergo Mouse Pro is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for Aurora Ergo Mouse Pro. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "mouse",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$79.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.8 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is Aurora Ergo Mouse Pro worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-2",
    "slug": "northkey-low-profile-75",
    "title": "NorthKey Low-Profile 75",
    "brand": "NorthKey",
    "category": "keyboard",
    "tagline": "Quiet, low keys that suit shared rooms and long documents.",
    "price": "$119.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.7,
    "badge": "",
    "image": "",
    "imageAlt": "NorthKey Low-Profile 75",
    "hue": 210,
    "quickVerdict": "Demo verdict: NorthKey Low-Profile 75 is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for NorthKey Low-Profile 75. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "keyboard",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$119.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.7 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is NorthKey Low-Profile 75 worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-3",
    "slug": "halobar-monitor-light",
    "title": "HaloBar Monitor Light",
    "brand": "HaloBar",
    "category": "monitor",
    "tagline": "Screen light without glare on the display itself.",
    "price": "$99.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.6,
    "badge": "",
    "image": "",
    "imageAlt": "HaloBar Monitor Light",
    "hue": 36,
    "quickVerdict": "Demo verdict: HaloBar Monitor Light is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for HaloBar Monitor Light. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "monitor",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$99.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.6 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is HaloBar Monitor Light worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-4",
    "slug": "atlas-laptop-stand",
    "title": "Atlas Laptop Stand",
    "brand": "Atlas",
    "category": "desk",
    "tagline": "Raises the screen to eye level and folds flat for a bag.",
    "price": "$59.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.7,
    "badge": "Best value",
    "image": "",
    "imageAlt": "Atlas Laptop Stand",
    "hue": 150,
    "quickVerdict": "Demo verdict: Atlas Laptop Stand is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for Atlas Laptop Stand. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "desk",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$59.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.7 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is Atlas Laptop Stand worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-5",
    "slug": "quietroom-headset-one",
    "title": "QuietRoom Headset One",
    "brand": "QuietRoom",
    "category": "audio",
    "tagline": "Clear calls first, music second, no squeeze on glasses.",
    "price": "$149.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.5,
    "badge": "",
    "image": "",
    "imageAlt": "QuietRoom Headset One",
    "hue": 260,
    "quickVerdict": "Demo verdict: QuietRoom Headset One is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for QuietRoom Headset One. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "audio",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$149.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.5 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is QuietRoom Headset One worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-6",
    "slug": "flowtrack-vertical-mouse",
    "title": "FlowTrack Vertical Mouse",
    "brand": "FlowTrack",
    "category": "mouse",
    "tagline": "A handshake grip that some wrists simply prefer.",
    "price": "$69.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.4,
    "badge": "",
    "image": "",
    "imageAlt": "FlowTrack Vertical Mouse",
    "hue": 190,
    "quickVerdict": "Demo verdict: FlowTrack Vertical Mouse is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for FlowTrack Vertical Mouse. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "mouse",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$69.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.4 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is FlowTrack Vertical Mouse worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-7",
    "slug": "keyline-split-board",
    "title": "Keyline Split Board",
    "brand": "Keyline",
    "category": "keyboard",
    "tagline": "Two halves you can angle to match your shoulders.",
    "price": "$179.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.6,
    "badge": "",
    "image": "",
    "imageAlt": "Keyline Split Board",
    "hue": 280,
    "quickVerdict": "Demo verdict: Keyline Split Board is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for Keyline Split Board. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "keyboard",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$179.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.6 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is Keyline Split Board worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-8",
    "slug": "vista-27-qhd-monitor",
    "title": "Vista 27 QHD Monitor",
    "brand": "Vista",
    "category": "monitor",
    "tagline": "Sharp text, honest colour, a stand that actually adjusts.",
    "price": "$329.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.8,
    "badge": "Editor's choice",
    "image": "",
    "imageAlt": "Vista 27 QHD Monitor",
    "hue": 200,
    "quickVerdict": "Demo verdict: Vista 27 QHD Monitor is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for Vista 27 QHD Monitor. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "monitor",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$329.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.8 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is Vista 27 QHD Monitor worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-9",
    "slug": "cablenest-docking-hub",
    "title": "CableNest Docking Hub",
    "brand": "CableNest",
    "category": "desk",
    "tagline": "One cable to the laptop, everything else stays plugged in.",
    "price": "$89.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.5,
    "badge": "",
    "image": "",
    "imageAlt": "CableNest Docking Hub",
    "hue": 24,
    "quickVerdict": "Demo verdict: CableNest Docking Hub is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for CableNest Docking Hub. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "desk",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$89.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.5 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is CableNest Docking Hub worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-10",
    "slug": "studiomic-desk-one",
    "title": "StudioMic Desk One",
    "brand": "StudioMic",
    "category": "audio",
    "tagline": "A microphone that makes a normal room sound calmer.",
    "price": "$129.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.7,
    "badge": "",
    "image": "",
    "imageAlt": "StudioMic Desk One",
    "hue": 330,
    "quickVerdict": "Demo verdict: StudioMic Desk One is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for StudioMic Desk One. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "audio",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$129.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.7 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is StudioMic Desk One worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-11",
    "slug": "palmrest-contour-pad",
    "title": "PalmRest Contour Pad",
    "brand": "PalmRest",
    "category": "desk",
    "tagline": "A small pad that takes pressure off the wrist edge.",
    "price": "$29.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.3,
    "badge": "Best value",
    "image": "",
    "imageAlt": "PalmRest Contour Pad",
    "hue": 140,
    "quickVerdict": "Demo verdict: PalmRest Contour Pad is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for PalmRest Contour Pad. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "desk",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$29.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.3 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is PalmRest Contour Pad worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  },
  {
    "id": "demo-12",
    "slug": "travelkeys-fold-mini",
    "title": "TravelKeys Fold Mini",
    "brand": "TravelKeys",
    "category": "keyboard",
    "tagline": "A travel board that does not feel like a toy.",
    "price": "$74.00",
    "priceUpdatedDate": "Demo price — check before buying",
    "affiliateUrl": "#demo-link",
    "rating": 4.4,
    "badge": "",
    "image": "",
    "imageAlt": "TravelKeys Fold Mini",
    "hue": 320,
    "quickVerdict": "Demo verdict: TravelKeys Fold Mini is shown here to demonstrate the review layout. Replace this with your own tested conclusion before publishing.",
    "buyIf": [
      "You want the benefit described in the tagline",
      "You prefer simple setup over deep customisation",
      "Your budget is close to the demo price shown"
    ],
    "skipIf": [
      "You need a feature this demo listing does not claim",
      "You are buying for a very different use case"
    ],
    "testingSummary": "Demo content. In a live site, describe how long you used the product, what you compared it with, and what surprised you.",
    "pros": [
      "Clear, specific strength (demo)",
      "Comfortable for everyday use (demo)",
      "Simple to set up (demo)"
    ],
    "cons": [
      "Demo listing — verify real specifications",
      "Availability and price change over time"
    ],
    "review": [
      "This is a demo review for TravelKeys Fold Mini. A real review should start with who this is for, then what daily use actually felt like after the first week.",
      "Replace these paragraphs with your own hands-on notes: setup, comfort, battery or build quality, and the small annoyances spec sheets never mention.",
      "Finish with a plain recommendation. Readers trust a review that says who should skip a product as clearly as who should buy it."
    ],
    "specs": [
      {
        "label": "Category",
        "value": "keyboard",
        "benefit": "Fits the desk setup described above"
      },
      {
        "label": "Demo price",
        "value": "$74.00",
        "benefit": "Replace with a dated real price"
      },
      {
        "label": "Rating",
        "value": "4.4 / 5",
        "benefit": "Your own score, explained in the verdict"
      }
    ],
    "alternatives": [
      {
        "name": "A cheaper alternative (demo)",
        "priceRange": "Lower",
        "bestFor": "Tight budgets",
        "url": "#demo-link"
      },
      {
        "name": "A premium alternative (demo)",
        "priceRange": "Higher",
        "bestFor": "Maximum features",
        "url": "#demo-link"
      }
    ],
    "faqs": [
      {
        "q": "Is TravelKeys Fold Mini worth it?",
        "a": "Demo answer. Replace with your tested conclusion and who it suits."
      },
      {
        "q": "Where should I check the current price?",
        "a": "Use the retailer link on this page and confirm price and availability there."
      }
    ],
    "publishedAt": "2026-12-01",
    "demo": true
  }
];

export const demoPosts: Post[] = [
  {
    "id": "post-1",
    "slug": "desk-setup-that-does-not-hurt",
    "title": "How to set up a desk that does not hurt by Friday",
    "excerpt": "A demo guide showing the article layout: key takeaways first, clear sections, and the gear mentioned collected at the end.",
    "category": "Buying guide",
    "readTime": "6 min read",
    "publishedAt": "2026-12-05",
    "updatedAt": "2026-12-20",
    "keyTakeaways": [
      "Start with the problem you feel every day, not the most expensive item.",
      "Comfort upgrades beat specification upgrades for most desks.",
      "Replace this demo text with your own tested advice."
    ],
    "sections": [
      {
        "heading": "Start with posture, then products",
        "content": "Demo section. Explain the order you recommend and why, in plain language a first-time buyer can follow.",
        "recommendedProductSlug": "aurora-ergo-mouse-pro"
      },
      {
        "heading": "What to buy first",
        "content": "Demo section. Give a short priority list for two budgets so readers can stop reading and still decide well."
      },
      {
        "heading": "What to skip",
        "content": "Demo section. Naming what not to buy builds more trust than another recommendation."
      }
    ],
    "hue": 168
  },
  {
    "id": "post-2",
    "slug": "what-to-upgrade-first",
    "title": "Mouse, keyboard or monitor light: what to upgrade first",
    "excerpt": "A demo guide showing the article layout: key takeaways first, clear sections, and the gear mentioned collected at the end.",
    "category": "Buying guide",
    "readTime": "6 min read",
    "publishedAt": "2026-12-05",
    "updatedAt": "2026-12-20",
    "keyTakeaways": [
      "Start with the problem you feel every day, not the most expensive item.",
      "Comfort upgrades beat specification upgrades for most desks.",
      "Replace this demo text with your own tested advice."
    ],
    "sections": [
      {
        "heading": "Start with posture, then products",
        "content": "Demo section. Explain the order you recommend and why, in plain language a first-time buyer can follow.",
        "recommendedProductSlug": "halobar-monitor-light"
      },
      {
        "heading": "What to buy first",
        "content": "Demo section. Give a short priority list for two budgets so readers can stop reading and still decide well."
      },
      {
        "heading": "What to skip",
        "content": "Demo section. Naming what not to buy builds more trust than another recommendation."
      }
    ],
    "hue": 36
  },
  {
    "id": "post-3",
    "slug": "calm-home-office-audio",
    "title": "A calm home-office audio setup on a budget",
    "excerpt": "A demo guide showing the article layout: key takeaways first, clear sections, and the gear mentioned collected at the end.",
    "category": "Guide",
    "readTime": "6 min read",
    "publishedAt": "2026-12-05",
    "updatedAt": "2026-12-20",
    "keyTakeaways": [
      "Start with the problem you feel every day, not the most expensive item.",
      "Comfort upgrades beat specification upgrades for most desks.",
      "Replace this demo text with your own tested advice."
    ],
    "sections": [
      {
        "heading": "Start with posture, then products",
        "content": "Demo section. Explain the order you recommend and why, in plain language a first-time buyer can follow.",
        "recommendedProductSlug": "quietroom-headset-one"
      },
      {
        "heading": "What to buy first",
        "content": "Demo section. Give a short priority list for two budgets so readers can stop reading and still decide well."
      },
      {
        "heading": "What to skip",
        "content": "Demo section. Naming what not to buy builds more trust than another recommendation."
      }
    ],
    "hue": 260
  }
];

export const demoCategories: Category[] = [
  {
    "id": "mouse",
    "slug": "mouse",
    "name": "Ergonomic Mice",
    "description": "Mice shaped for long coding days, not gaming desks.",
    "icon": "mouse"
  },
  {
    "id": "keyboard",
    "slug": "keyboard",
    "name": "Keyboards",
    "description": "Boards that stay comfortable through a full work week.",
    "icon": "keyboard"
  },
  {
    "id": "monitor",
    "slug": "monitor",
    "name": "Monitor Gear",
    "description": "Light, arms and screens that reduce eye strain.",
    "icon": "monitor"
  },
  {
    "id": "desk",
    "slug": "desk",
    "name": "Desk Accessories",
    "description": "Small upgrades that make a desk easier to live with.",
    "icon": "desk"
  },
  {
    "id": "audio",
    "slug": "audio",
    "name": "Audio",
    "description": "Headsets and speakers for calls, focus and music.",
    "icon": "audio"
  }
];

export const demoFaqs: Faq[] = [
  {
    "id": "f1",
    "q": "How do you choose products to review?",
    "a": "Demo answer: replace with your real selection and testing process."
  },
  {
    "id": "f2",
    "q": "Do affiliate links cost me more?",
    "a": "No. The price is the same; the site may earn a commission. See the affiliate disclosure."
  },
  {
    "id": "f3",
    "q": "Are prices up to date?",
    "a": "Prices change. Each review shows when its price was last checked; confirm on the retailer page."
  }
];
