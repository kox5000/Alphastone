import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alpha Stone365 | Digital Products & Technology",
  description: "Alpha Stone builds web and mobile applications, cloud infrastructure, and connected business systems.",
  icons: { icon: "/alpha-stone.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
