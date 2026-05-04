export const siteConfig = {
  name: "Life Made Easy",
  shortName: "LME",
  description:
    "Connect with skilled professionals or offer your expertise. Life Made Easy is a service marketplace where users find, communicate, and collaborate seamlessly.",
  url: process.env.NEXT_PUBLIC_APP_URL!,
  ogImage: "/og-default.png",
  twitter: {
    handle: "@lifemadeeasy",
    cardType: "summary_large_image" as const,
  },
  keywords: [
    "service marketplace",
    "find services",
    "hire professionals",
    "freelance",
    "skills",
    "life made easy",
  ],
} as const;
