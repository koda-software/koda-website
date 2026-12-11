import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Sora } from "next/font/google";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CtaTracker } from "@/components/analytics/CtaTracker";
import { JourneyTracker } from "@/components/analytics/JourneyTracker";
import { ConsentManager } from "@/components/consent/ConsentManager";
import { commonContent } from "@/content/pl/common";
import { CONSENT_BOOTSTRAP } from "@/lib/consent/google";
import { localizePath } from "@/lib/i18n/routes";
import { OrganizationJsonLd, WebsiteJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/lib/seo/site";
import "../globals.css";

const sora = Sora({
  variable: "--font-sans-brand",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-sans-ui",
  // Next has no size metrics for this family, so it cannot generate a matched fallback.
  adjustFontFallback: false,
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const dynamic = "force-static";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.titleSuffix}`,
  },
  description: "KodaSoft tworzy Opero, platformę BPM low-code do procesów, dokumentów i danych firmy.",
  applicationName: siteConfig.name,
  icons: {
    icon: [
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  other: {
    "apple-mobile-web-app-title": siteConfig.name,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PolishRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl" className={`${sora.variable} ${atkinson.variable} h-full antialiased`}>
      <body className={`${atkinson.className} min-h-full`}>
        <Script id="consent-default" strategy="beforeInteractive">
          {CONSENT_BOOTSTRAP}
        </Script>
        <OrganizationJsonLd />
        <WebsiteJsonLd />
        {children}
        <SpeedInsights />
        <JourneyTracker />
        <CtaTracker />
        <ConsentManager content={commonContent.consent} locale="pl" privacyHref={localizePath("pl", "privacy")} />
      </body>
    </html>
  );
}
