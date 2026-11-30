export const siteConfig = {
  name: "Eri",
  title: "Eri: Ground-Level Field Intelligence Across Nigeria",
  description:
    "Eri gathers verified ground truth across Nigeria through field teams, store audits, consumer interviews, and trade spend verification.",
  // useeri.com is the canonical domain. useeri.africa redirects here (see
  // next.config.ts), so canonicals, the sitemap and structured data must
  // never point at it.
  url: "https://www.useeri.com",
  alternateUrls: ["https://useeri.com", "https://useeri.africa"],
  askEriHref: process.env.NEXT_PUBLIC_ASK_ERI_URL || "https://ask.useeri.com",
  ogImage: "/images/about/folder.png",
  keywords: [
    "Eri",
    "useeri.com",
    "Run a study Nigeria",
    "Self-serve market research Nigeria",
    "Field Intelligence Nigeria",
    "Market Research Nigeria",
    "Consumer Insights Africa",
    "Retail Audit Nigeria",
    "Boots on the Ground Research",
    "Field Surveys Lagos",
    "Trade Spend Verification",
    "Ground Truth Intelligence",
  ],
  authors: [
    {
      name: "Eri",
      url: "https://www.useeri.com",
    },
  ],
  creator: "Eri",
  twitterHandle: "@use__eri",
  contact: {
    address: "97 Adeola Odeku Street, Victoria Island, Lagos",
    phoneDisplay: "+234 814 297 0965",
    phoneHref: "tel:+2348142970965",
    whatsappHref: "https://wa.me/2348142970965",
    email: "info@useeri.com",
    emailHref: "mailto:info@useeri.com",
  },
} as const;

