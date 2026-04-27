import type { Metadata } from "next";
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

const siteName = "Akara Café";
const siteUrl = "https://akara.cafe";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
  description:
    "Order authentic Nigerian akara, pap and breakfast favorites. Pay by bank transfer, upload your receipt, and track your order in real time.",
  applicationName: siteName,
  keywords: [
    "Akara",
    "Pap",
    "Nigerian breakfast",
    "Order food online",
    "Akara Cafe",
    "Abuja",
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title: siteName,
    description:
      "Order authentic Nigerian akara, pap and breakfast favorites. Pay by transfer, upload receipt, and track your order.",
    siteName,
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description:
      "Order authentic Nigerian akara, pap and breakfast favorites. Pay by transfer, upload receipt, and track your order.",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
