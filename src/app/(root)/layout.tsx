import Navbar from "@/components/allComponents/Navbar";
import Footer from "@/components/allComponents/Footer";
import React from "react";

// Public site shell: Navbar + Footer shared by pages in this route group (not dashboard).
const HomePagelayout = ({ children }: LayoutProps<"/">) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export default HomePagelayout;