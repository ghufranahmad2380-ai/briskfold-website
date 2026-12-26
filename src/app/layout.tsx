import type { Metadata } from "next";
import "./globals.css";
import NavigationMenu from "@/components/navigation-menu";

export const metadata: Metadata = {
  title: "Briskfold — Be the place they find",
  description: "Websites that help customers discover your business and get in touch.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}<NavigationMenu /></body>
    </html>
  );
}
