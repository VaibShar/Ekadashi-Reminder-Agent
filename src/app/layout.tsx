import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vaibhav's Ekadashi Agent — Never Miss Ekadashi Again",
  description:
    "Receive peaceful, automatic reminders before every Ekadashi. Calendar invitations included. A personal devotional assistant sent with love.",
  keywords: ["Ekadashi", "ISKCON", "Vaishnava", "reminder", "Hare Krishna", "vrata"],
  openGraph: {
    title: "Never Miss Ekadashi Again",
    description: "Automatic Ekadashi reminders with calendar invites — effortless devotion.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&family=Noto+Serif+Devanagari:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
