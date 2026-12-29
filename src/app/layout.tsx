import type { Metadata, Viewport } from "next";
import { Albert_Sans, Anybody } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { profile } from "@/data/profile";
import { siteUrl } from "@/data/site";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--display" });
const text = Albert_Sans({ subsets: ["latin"], variable: "--text" });

const description = "Windows apps, security tools, games and websites by Mohamed Ali Jemmali, a cybersecurity engineering student in Tunisia.";

export const metadata: Metadata = {
  title: "Mohamed Ali Jemmali, software and security",
  description,
  icons: { icon: "/favicon.svg" },
  metadataBase: siteUrl,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: { title: "Mohamed Ali Jemmali", description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffc21a", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "Software developer and cybersecurity engineering student",
    address: { "@type": "PostalAddress", addressLocality: "Mahdia", addressCountry: "TN" },
    email: profile.email,
    sameAs: [profile.github],
  };

  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
