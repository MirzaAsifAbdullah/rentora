import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function CtaBand() {
  return (
    <section className="bg-[#f6f5f1] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-zinc-900 px-6 py-12 text-center sm:px-12 sm:py-16">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80bd50] uppercase">
            Ready when you are
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Get the equipment you need, only for as long as you need it
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/70">
            Browse approved listings from verified owners, or list your own gear
            and start earning from it.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href="/equipment" />}
              className="h-11 rounded-none bg-[#80bd50] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#6da640]"
            >
              Browse equipment
              <ArrowRightIcon className="size-4" />
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/sign-up" />}
              variant="outline"
              className="h-11 rounded-none border-white/30 bg-transparent px-8 text-sm font-semibold text-white hover:border-white hover:bg-white hover:text-zinc-900"
            >
              Create an account
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
