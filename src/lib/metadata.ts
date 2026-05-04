import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

type CreateMetadataInput = {
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
  keywords?: string[];
};

export function createMetadata({
  title,
  description,
  image,
  noIndex = false,
  keywords,
}: CreateMetadataInput): Metadata {
  const ogImage = image ?? siteConfig.ogImage;

  return {
    title,
    description,
    keywords: keywords ?? [...siteConfig.keywords],
    ...(noIndex && {
      robots: { index: false, follow: false },
    }),
    openGraph: {
      title,
      description,
      url: siteConfig.url,
      siteName: siteConfig.name,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: siteConfig.twitter.cardType,
      title,
      description,
      images: [ogImage],
      creator: siteConfig.twitter.handle,
    },
  };
}
