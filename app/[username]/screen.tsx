import type { PortfolioData } from "@/lib/github"
import { PortfolioTemplate } from "@/templates"
import { DetailsScreen } from "@/templates/details"
import { Gallery } from "@/templates/gallery"

export type Wanted = { template?: string, preview?: boolean }

export function Screen({ data, template, preview }: Wanted & { data: PortfolioData }) {
  if (template === "details") return <DetailsScreen data={data}/>
  if (template === "gallery") return <Gallery data={data}/>
  return <PortfolioTemplate data={data} template={template} preview={preview}/>
}
