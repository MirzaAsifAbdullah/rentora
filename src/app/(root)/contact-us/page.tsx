import type { Metadata } from "next"
import {
  ArrowRightIcon,
  MailIcon,
  ShieldCheckIcon,
  UserRoundCheckIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "Contact Us | Rentora",
  description:
    "Contact the Rentora administration team to request owner access or ask a question about the marketplace.",
}

const CONTACT_EMAIL = "s19502003855@nu.ac.bd"

const OWNER_STEPS = [
  {
    title: "Create your Rentora account",
    description:
      "Every new user is registered as a Customer by default. You can sign up with email or Google.",
  },
  {
    title: "Email the admin team",
    description:
      "Send a message from your registered email with the equipment you would like to list and your location.",
  },
  {
    title: "Get owner access",
    description:
      "Our admin team reviews the request and updates your role. Once approved, you can publish equipment listings.",
  },
]

export default function ContactUsPage() {
  return (
    <main className="bg-[#f6f5f1]">
      <section className="border-b border-zinc-200/80 bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
              Contact Rentora
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-zinc-900 sm:text-5xl">
              We are here to help
            </h1>
            <p className="mt-4 text-sm leading-6 text-zinc-500 sm:text-base">
              Questions about renting equipment or listing your own? Reach the
              Rentora team by email and our administration team will assist
              you.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1200px] gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1.45fr_1fr] lg:px-8 lg:py-16">
        <Card className="gap-0 rounded-2xl bg-white ring-zinc-200/80 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(8)]">
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#eef6e6] text-[#4f7d2a]">
                <UserRoundCheckIcon className="size-5" />
              </div>

              <div>
                <h2 className="font-serif text-2xl font-medium tracking-tight text-zinc-900">
                  Become an equipment owner
                </h2>
                <p className="mt-1 text-sm leading-6 text-zinc-500">
                  Owner access is granted by the Rentora administration team.
                </p>
              </div>
            </div>

            <p className="text-sm leading-7 text-zinc-600 sm:text-[15px]">
              Want to become an equipment owner on Rentora? Every new user is
              registered as a Customer by default. If you want to list your
              equipment and become an Owner, please contact our administration
              team using the email address below. Our admin team will assist
              you with the role change.
            </p>

            <Separator className="bg-zinc-200/80" />

            <div className="rounded-xl border border-dashed border-zinc-300 bg-[#faf9f6] p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-zinc-500 uppercase">
                <MailIcon className="size-4 text-[#6da640]" />
                Official contact email
              </div>

              <p className="mt-3 font-mono text-sm break-all text-zinc-900 sm:text-base">
                {CONTACT_EMAIL}
              </p>

              <Button
                nativeButton={false}
                render={<a href={`mailto:${CONTACT_EMAIL}`} />}
                className="mt-4 h-11 gap-2 rounded-full bg-[#2b2118] px-6 text-sm font-semibold text-white hover:bg-[#80bd50]"
              >
                <MailIcon className="size-4" />
                Email the admin team
                <ArrowRightIcon className="size-4" />
              </Button>

              <p className="mt-3 text-xs leading-5 text-zinc-500">
                This button opens your email app with the admin address already
                filled in.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="gap-0 rounded-2xl bg-white ring-zinc-200/80 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]">
            <CardContent className="flex flex-col gap-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
                  Simple process
                </p>
                <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight text-zinc-900">
                  How to request owner access
                </h2>
              </div>

              <ol className="flex flex-col gap-5">
                {OWNER_STEPS.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3">
                    <Badge
                      variant="outline"
                      className="mt-0.5 size-8 shrink-0 justify-center rounded-full border-0 bg-[#eef6e6] text-xs font-semibold text-[#4f7d2a]"
                    >
                      {index + 1}
                    </Badge>

                    <div>
                      <h3 className="text-sm font-semibold text-zinc-900">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-500">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card className="gap-0 rounded-2xl border border-dashed border-zinc-300 bg-transparent py-5 ring-0 [--card-spacing:--spacing(5)]">
            <CardContent className="flex items-start gap-3">
              <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-[#6da640]" />
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Roles stay secure
                </h2>
                <p className="mt-1 text-xs leading-5 text-zinc-500">
                  Only the admin team can change account roles. Your account is
                  never upgraded automatically, so email us whenever you are
                  ready.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  )
}
