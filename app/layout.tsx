import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TimeZoneSync } from "@/components/app/time-zone-sync";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Kestrel Studio CRM", template: "%s | Kestrel Studio CRM" },
  description: "A working CRM demo with AI built in, for a fictional marketing agency. Built by Zeki.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <TimeZoneSync />
        {children}
      </body>
    </html>
  );
}
