import { Suspense } from "react"

import Hero from "@/components/allComponents/Hero"
import { CategorySection } from "@/components/allComponents/CategorySection"
import {
  FeaturedEquipment,
  FeaturedEquipmentSkeleton,
} from "@/components/allComponents/FeaturedEquipment"

export default function Home() {
  return (
    <main>
      <Hero />

      <Suspense fallback={<FeaturedEquipmentSkeleton />}>
        <FeaturedEquipment />
      </Suspense>

      <CategorySection />
    </main>
  )
}
