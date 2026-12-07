import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yaseen-shahid-one.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Muhammad Yaseen Shahid | Poet, Author & Researcher",
    template: "%s | Muhammad Yaseen Shahid",
  },
  description: "The official literary home of Muhammad Yaseen Shahid — poetry, prose, reflections and books. Words that remain.",
  applicationName: "Muhammad Yaseen Shahid",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Muhammad Yaseen Shahid",
    title: "Muhammad Yaseen Shahid | Poet, Author & Researcher",
    description: "Poetry, prose, reflections and books. Words that remain.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammad Yaseen Shahid | Poet, Author & Researcher",
    description: "Poetry, prose, reflections and books. Words that remain.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
