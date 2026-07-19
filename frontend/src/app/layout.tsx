import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Software Company - Turn Ideas Into Applications",
  description:
    "Submit a business idea and watch as multiple specialized AI employees collaborate to transform it into a production-ready application.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
