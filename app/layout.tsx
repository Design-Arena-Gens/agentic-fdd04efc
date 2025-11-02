import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Expense Meter",
  description: "Track your daily expenses with categories and monthly rollover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
