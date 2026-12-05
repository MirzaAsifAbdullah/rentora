import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRight, ShieldCheck, Wrench, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "About Us | Rentora",
  description:
    "Learn about Rentora — a rental marketplace connecting people who need equipment with owners who have it.",
};

const values = [
  {
    icon: Wrench,
    title: "Quality equipment",
    description:
      "Browse listings across categories like tools, events, and outdoor gear from verified owners.",
  },
  {
    icon: ShieldCheck,
    title: "Secure booking flow",
    description:
      "Requests go through a clear checkout and confirmation process so both sides know what to expect.",
  },
  {
    icon: Users,
    title: "Community driven",
    description:
      "Owners list what they have, renters find what they need — all in one place built for local and practical use.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#0b0f1c] px-5 py-20 text-white md:px-10 lg:px-16 lg:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,rgba(128,189,80,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-[1600px]">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#80bd50]">
            About Rentora
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance md:text-5xl lg:text-6xl">
            Rent smarter. Share what you have.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-300">
            Rentora is a marketplace for equipment rentals. We help customers find the right gear for a job
            or event and help owners earn from items that sit idle — with a simple, transparent experience
            from browse to booking.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button
              nativeButton={false}
              render={<Link href="/equipment" />}
              className="h-12 rounded-none bg-[#80bd50] px-8 text-sm font-semibold uppercase tracking-wide text-white hover:bg-[#6da640]"
            >
              Browse equipment
              <ArrowRight className="ml-2 size-4" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/contact-us" />}
              variant="outline"
              className="h-12 rounded-none border-white/70 bg-transparent px-8 text-sm font-semibold uppercase tracking-wide text-white hover:bg-white hover:text-black"
            >
              Contact us
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 lg:px-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#80bd50]">
              Our mission
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl">
              Make renting straightforward for everyone
            </h2>
            <p className="mt-6 text-base leading-relaxed text-zinc-600">
              We built Rentora to reduce friction: clear listings, practical categories, and a booking flow
              that keeps customers and owners aligned. Whether you need a tool for a weekend project or want
              to list equipment you already own, the goal is the same — less hassle, better outcomes.
            </p>
          </div>
          <div className="space-y-6">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-6 md:p-8">
              <h3 className="text-lg font-semibold text-zinc-900">For renters</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Search and filter equipment, view details, and request rentals with dates and quantity that
                fit your schedule.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-6 md:p-8">
              <h3 className="text-lg font-semibold text-zinc-900">For owners</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                List equipment, manage availability, and respond to rental requests through your dashboard.
              </p>
            </div>
          </div>
        </div>

        <Separator className="my-16 bg-zinc-200" />

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#80bd50]">
            What we stand for
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl">
            Built around trust and usability
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="border-zinc-200 shadow-sm">
                  <CardHeader>
                    <div className="flex size-11 items-center justify-center rounded-lg bg-[#80bd50]/15 text-[#5b8c35]">
                      <Icon className="size-5" aria-hidden />
                    </div>
                    <CardTitle className="mt-4 text-lg text-zinc-900">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm leading-relaxed text-zinc-600">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-200 bg-zinc-50 px-5 py-16 md:px-10 lg:px-16 lg:py-20">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 md:text-3xl">
              Ready to explore Rentora?
            </h2>
            <p className="mt-3 text-zinc-600">
              Find equipment for your next project or reach out if you have questions about how the platform
              works.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button
              nativeButton={false}
              render={<Link href="/equipment" />}
              className="h-11 rounded-none bg-[#80bd50] px-6 text-sm font-semibold text-white hover:bg-[#6da640]"
            >
              View equipment
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/contact-us" />}
              variant="outline"
              className="h-11 rounded-none border-zinc-300 px-6 text-sm font-semibold"
            >
              Contact us
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
