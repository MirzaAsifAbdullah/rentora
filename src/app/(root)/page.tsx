import { Suspense } from "react"

import Hero from "@/components/allComponents/Hero"
import { CategorySection } from "@/components/allComponents/CategorySection"
import {
  FeaturedEquipment,
  FeaturedEquipmentSkeleton,
} from "@/components/allComponents/FeaturedEquipment"
import { WhyChooseUs } from "@/components/allComponents/WhyChooseUs"
import { HowItWorks } from "@/components/allComponents/HowItWorks"
import { ReviewsSection } from "@/components/allComponents/ReviewsSection"
import { CtaBand } from "@/components/allComponents/CtaBand"

export default function Home() {
  return (
    <main>
      <Hero />

      <Suspense fallback={<FeaturedEquipmentSkeleton />}>
        <FeaturedEquipment />
      </Suspense>

      <CategorySection />

      <WhyChooseUs />

      <HowItWorks />

      <ReviewsSection />

      <CtaBand />
    </main>
  )
}
