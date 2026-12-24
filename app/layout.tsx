import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Canteen Counter | Campus delivery quote",
  description: "Calculate a campus canteen delivery quote and see every fee before you order.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
