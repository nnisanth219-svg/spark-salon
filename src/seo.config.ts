// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "",
  "siteName": "Spark Salon",
  "defaultTitle": "Spark Salon & Academy | Beauty and Bridal in Thanjavur",
  "titleTemplate": "%s | Spark Salon & Academy",
  "defaultDescription": "Premium salon, bridal artistry and beauty academy in Thanjavur. Hair, skin, nails and makeup, crafted around you at SPARK SALON & ACADEMY.",
  "keywords": [],
  "locale": "en",
  "themeColor": "",
  "image": "https://spark-salon.monstarx.app/og-image.jpg?v=3",
  "imageAlt": "SPARK SALON & ACADEMY — premium salon and academy in Thanjavur",
  "twitterSite": "",
  "twitterCard": "summary_large_image",
  "indexable": false,
  "robots": {
    "mode": "allow",
    "disallow": [],
    "aiCrawlers": "allow",
    "custom": ""
  },
  "sitemap": {
    "enabled": true,
    "exclude": [
      "/admin",
      "/login"
    ],
    "extra": []
  },
  "llms": {
    "enabled": true,
    "summary": "",
    "notes": ""
  },
  "organization": {
    "name": "Spark Salon",
    "type": "Organization",
    "logo": null,
    "sameAs": [],
    "email": "",
    "phone": "",
    "address": ""
  },
  "verification": {
    "google": "",
    "bing": "",
    "yandex": "",
    "pinterest": ""
  },
  "faq": [],
  "pages": [
    {
      "path": "/",
      "title": "SPARK SALON | Premium Salon and Academy",
      "description": "Premium salon, bridal artistry and beauty academy in Thanjavur. Hair, skin, nails and makeup, crafted around you at SPARK SALON & ACADEMY.",
      "image": "https://spark-salon.monstarx.app/og-image.jpg?v=3",
      "summary": "Spark Salon & Academy in Thanjavur offers hair, skin, nails, makeup, bridal artistry and beauty classes. Enquire about appointments and courses on WhatsApp."
    },
    {
      "path": "/about",
      "title": "Our Story",
      "description": "Discover the philosophy and approach behind Spark Salon & Academy in Thanjavur."
    },
    {
      "path": "/academy",
      "title": "Beauty Academy in Thanjavur",
      "description": "Discover makeup classes, nail art, skin and hair classes and other beauty training at Spark Academy."
    },
    {
      "path": "/admin",
      "title": "Website Admin",
      "noindex": true
    },
    {
      "path": "/apple-touch-icon.png"
    },
    {
      "path": "/appointment",
      "title": "Appointment Enquiry",
      "description": "Send Spark Salon & Academy an appointment enquiry on WhatsApp."
    },
    {
      "path": "/bridal",
      "title": "Bridal Makeup in Thanjavur",
      "description": "Explore bridal makeup, wedding hair styling and bridal beauty at Spark Salon & Academy."
    },
    {
      "path": "/contact",
      "title": "Contact & Directions",
      "description": "Find Spark Salon & Academy in Thanjavur. Call, email or enquire on WhatsApp."
    },
    {
      "path": "/favicon-16x16.png"
    },
    {
      "path": "/favicon-32x32.png"
    },
    {
      "path": "/favicon.ico"
    },
    {
      "path": "/gallery",
      "title": "Our Work & Salon Films",
      "description": "Explore Spark Salon's real work, salon films and beauty inspiration."
    },
    {
      "path": "/llms.txt"
    },
    {
      "path": "/login",
      "title": "Admin Sign In",
      "noindex": true
    },
    {
      "path": "/og-image.jpg"
    },
    {
      "path": "/pricing",
      "title": "Service & Membership Pricing",
      "description": "Ask Spark Salon & Academy about current salon service prices and member rates."
    },
    {
      "path": "/robots.txt"
    },
    {
      "path": "/services",
      "title": "Salon Services in Thanjavur",
      "description": "Explore hair, skin, nails, makeup and beauty services at Spark Salon & Academy."
    },
    {
      "path": "/sitemap.xml"
    },
    {
      "path": "/spark-logo.svg"
    }
  ],
  "paths": [
    "/",
    "/about",
    "/academy",
    "/admin",
    "/apple-touch-icon.png",
    "/appointment",
    "/bridal",
    "/contact",
    "/favicon-16x16.png",
    "/favicon-32x32.png",
    "/favicon.ico",
    "/gallery",
    "/llms.txt",
    "/login",
    "/og-image.jpg",
    "/pricing",
    "/robots.txt",
    "/services",
    "/sitemap.xml",
    "/spark-logo.svg"
  ],
  "privatePaths": [
    "/",
    "/about",
    "/academy",
    "/admin",
    "/apple-touch-icon.png",
    "/appointment",
    "/bridal",
    "/contact",
    "/favicon-16x16.png",
    "/favicon-32x32.png",
    "/favicon.ico",
    "/gallery",
    "/llms.txt",
    "/login",
    "/og-image.jpg",
    "/pricing",
    "/robots.txt",
    "/services",
    "/sitemap.xml",
    "/spark-logo.svg"
  ]
}

export default seo
