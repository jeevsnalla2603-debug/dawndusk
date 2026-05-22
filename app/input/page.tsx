import { Suspense } from "react"
import InputPageClient from "./InputPageClient"

export default function InputPage() {
  return (
    <Suspense>
      <InputPageClient />
    </Suspense>
  )
}
