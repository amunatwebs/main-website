import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { site } from "@/lib/site";
import { ContactProvider } from "@/components/contact/ContactProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/effects/Preloader";
import { Cursor } from "@/components/effects/Cursor";
import { TouchBurst } from "@/components/effects/TouchBurst";
import { BackToTop } from "@/components/effects/BackToTop";

// Chillax (Fontshare, ITF Free Font License — self-hosting allowed, see src/fonts/Chillax-LICENSE.txt).
// next/font/local serves it from our own domain with preload + no layout shift, instead of the Fontshare CDN.
const chillax = localFont({
  src: "../fonts/Chillax-Variable.woff2",
  weight: "200 700", // variable font: one file covers every weight
  variable: "--font-chillax",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url), // makes relative OG/canonical URLs absolute → https://amunat.com/...
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: site.title,
    description: "We turn ideas into powerful digital experiences.",
    url: "/",
    siteName: site.name,
    type: "website",
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1C1D21",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={chillax.variable}>
      <body>
        <ContactProvider>
          <Preloader />
          <Cursor />
          <TouchBurst />
          <Header />
          {children}
          <Footer />
          <BackToTop />
        </ContactProvider>
        <Analytics />
      </body>
    </html>
  );
}
