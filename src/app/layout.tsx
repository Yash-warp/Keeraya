import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Keeraya — Why Buy It? Someone Nearby Has It.",
  description:
    "That camera for one trip, that drill for one hole, that lab coat you forgot about till 8 am. Borrow it instead.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8f8fa] text-[#151517] font-sans selection:bg-[#ef2323]/15 selection:text-[#151517]">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
