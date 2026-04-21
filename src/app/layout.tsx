import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amex Platinum Analyzer",
  description:
    "Upload your Amex Platinum export and see which benefits you captured, which you missed, and what your Membership Rewards are worth.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
