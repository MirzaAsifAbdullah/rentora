import Link from "next/link";

import { Separator } from "@/components/ui/separator";

const footerLinks = {
  explore: [
    { name: "Home", href: "/" },
    { name: "All Equipment", href: "/equipment" },
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact-us" },
  ],
  account: [
    { name: "Sign In", href: "/sign-in" },
    { name: "Register", href: "/sign-up" },
  ],
};

const COPYRIGHT_YEAR = 2026;

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0b0f1c] text-white">
      <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10 lg:px-16 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight text-white md:text-3xl"
            >
              Rentora<span className="text-[#80bd50]">.</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              Rent equipment with confidence. Browse listings, book securely, and manage rentals from one place.
            </p>
            <p className="mt-4 text-sm text-zinc-400">
              Contact:{" "}
              <a
                href="mailto:s19502003855@nu.ac.bd"
                className="font-medium text-[#80bd50] hover:text-[#6da640]"
              >
                s19502003855@nu.ac.bd
              </a>
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
              Explore
            </h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.explore.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-400 transition-colors hover:text-[#80bd50]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
              Account
            </h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.account.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-400 transition-colors hover:text-[#80bd50]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="mt-12 bg-white/10" />
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-500">
            © {COPYRIGHT_YEAR} Rentora. All rights reserved.
          </p>
          <p className="text-xs text-zinc-600">
            Built for reliable equipment rentals.
          </p>
        </div>
      </div>
    </footer>
  );
}
