import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Frontend Tech Pack | Product Design Launchpad",
  description:
    "A proposed one-month Frontend Tech Pack from Product Design Launchpad. Explore the curriculum, admissions exam and conditional pricing.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
