import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://mbox-viewer-rishvinreddy.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MBOX Viewer — Privacy-First Email Forensics",
    template: "%s | MBOX Viewer",
  },
  description:
    "Open, search, analyze, and investigate MBOX email archives directly in your browser. Privacy-first email forensics with local processing, header analysis, timelines, attachments, and forensic investigation tools.",
  applicationName: "MBOX Viewer",
  authors: [
    {
      name: "Rishvin Reddy",
      url: "https://rishvinreddy.vercel.app",
    },
  ],
  creator: "Rishvin Reddy",
  publisher: "Rishvin Reddy",
  keywords: [
    "MBOX Viewer",
    "MBOX Reader",
    "MBOX File Viewer",
    "Email Forensics",
    "Email Forensic Analysis",
    "Digital Forensics",
    "Email Archive Viewer",
    "MBOX Analyzer",
    "MBOX Parser",
    "Email Header Analyzer",
    "Email Investigation",
    "Forensic Email Viewer",
    "Google Takeout MBOX Viewer",
    "Browser MBOX Viewer",
    "Offline MBOX Viewer",
    "Rishvin Reddy",
  ],
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "MBOX Viewer",
    title: "MBOX Viewer — Privacy-First Email Forensics",
    description:
      "Explore, search, analyze, and investigate MBOX email archives directly in your browser — without uploading your mailbox.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MBOX Viewer — Privacy-First Email Forensics by Rishvin Reddy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBOX Viewer — Privacy-First Email Forensics",
    description:
      "Explore and investigate MBOX email archives locally in your browser.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  verification: {
    google: "gqSeJRumXVEo6URkxbldpICOXZ9OBRZ3gs-B-9Wu-4k",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08090b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
