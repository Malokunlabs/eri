import type { Metadata } from "next";

import { PHOTO_FIELD } from "@/features/research-agent/data";
import { studyFaqs } from "@/features/research-agent/faq";
import { FrontDoor } from "@/features/research-agent/front-door";
import { siteConfig } from "@/lib/site-config";

const title = "Run a study: market research in Nigeria, done by real people";
const description =
  "Describe what you need to know. Eri plans the study, sends vetted local researchers, pays them, checks every answer and shows you the proof.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/studies",
  },
  openGraph: {
    title,
    description,
    url: "/studies",
    images: [
      {
        url: PHOTO_FIELD,
        width: 2000,
        height: 1333,
        alt: "Two traders at a fabric stall in a Lagos market, in black and white",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [PHOTO_FIELD],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${siteConfig.url}/studies#service`,
      name: "Run a study",
      serviceType: "Market research fieldwork",
      description,
      url: `${siteConfig.url}/studies`,
      areaServed: { "@type": "Country", name: "Nigeria" },
      provider: { "@id": `${siteConfig.url}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${siteConfig.url}/studies#faq`,
      mainEntity: studyFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function StudiesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FrontDoor />
    </>
  );
}
