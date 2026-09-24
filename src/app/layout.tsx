import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteUrl } from "@/data/site";

export const metadata: Metadata = {
  title: "Mohamed Ali Jemmali — Software Engineer",
  description: "Software engineer and engineering student from Mahdia, Tunisia. I build useful web apps, browser tools and computer-vision systems.",
  icons: { icon: "/favicon.svg" },
  metadataBase: siteUrl,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    title: "Mohamed Ali Jemmali — Software Engineer",
    description: "Useful web apps, browser tools and computer-vision systems built in Tunisia.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#121314",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Mohamed Ali Jemmali",
    jobTitle: "Software Engineer — Full-Stack, AI & Computer Vision",
    address: { "@type": "PostalAddress", addressLocality: "Mahdia", addressCountry: "TN" },
    email: "jemmalimohamed0@gmail.com",
    sameAs: ["https://github.com/notAnKy"],
  };

  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </body>
    </html>
  );
}
