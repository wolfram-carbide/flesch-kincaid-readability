import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  const socialImage = new URL("/og.png", base).toString();
  return {
    metadataBase: base,
    title: "Readability Lab | Claude, but easier to read",
    description: "Give Claude a readability skill with a default Flesch Reading Ease target of 70 (higher is better). Inspect 13 before-and-after tests.",
    icons: { icon: "/icon.png", shortcut: "/icon.png" },
    openGraph: {
      title: "Readability Lab",
      description: "13 tests. One default: Flesch Reading Ease 70 (higher is better).",
      images: [{ url: socialImage, width: 1200, height: 630, alt: "Readability Lab: 13 tests, default 70 (higher is better)" }],
    },
    twitter: { card: "summary_large_image", title: "Readability Lab", description: "13 tests. One default: Flesch Reading Ease 70 (higher is better).", images: [socialImage] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
