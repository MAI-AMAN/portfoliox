import type { ReactNode } from "react"
import { MakingScreen } from "@/templates/making"

/** The making screen lives here so it stays up while the page underneath changes from the gallery to the website. */
export default function PersonLayout({ children }: { children: ReactNode }) {
  return <MakingScreen>{children}</MakingScreen>
}
