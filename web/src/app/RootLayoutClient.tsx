"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function RootLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isHome = pathname === "/";

  if (isAdmin) {
    return <div className="flex-grow flex flex-col">{children}</div>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-3 focus:left-3 focus:bg-white focus:text-primary focus:px-4 focus:py-2 focus:rounded-full focus:shadow-lg focus:font-semibold focus:text-sm"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className={`flex-grow ${isHome ? "" : "pt-24 md:pt-28"}`}>{children}</main>
      <Footer />
    </>
  );
}
