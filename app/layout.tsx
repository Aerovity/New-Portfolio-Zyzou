import type { Metadata, Viewport } from "next";
import localFont from 'next/font/local';
import "./globals.css";

const soriaFont = localFont({
  src: "../public/soria-font.ttf",
  variable: "--font-soria",
});

const vercettiFont = localFont({
  src: "../public/Vercetti-Regular.woff",
  variable: "--font-vercetti",
});

export const metadata: Metadata = {
  title: "Abdelaziz Brahmi",
  description: "Backend and AI developer, passionate about exploring the convergence of AI and full-stack development.",
  keywords: "Abdelaziz Brahmi, Zizou, Backend Developer, AI Developer, Python, TypeScript, React, Next.js, Machine Learning, Computer Vision, Portfolio",
  authors: [{ name: "Abdelaziz Brahmi" }],
  creator: "Abdelaziz Brahmi",
  publisher: "Abdelaziz Brahmi",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "Abdelaziz Brahmi - Backend & AI Developer",
    description: "Backend and AI developer, passionate about exploring the convergence of AI and full-stack development.",
    url: "https://www.abdelazizbrahmi.com",
    siteName: "Abdelaziz Brahmi's Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdelaziz Brahmi - Backend & AI Developer",
    description: "Backend and AI developer, passionate about exploring the convergence of AI and full-stack development.",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="overscroll-y-none">
      <body
        className={`${soriaFont.variable} ${vercettiFont.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
