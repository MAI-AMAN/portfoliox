import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import { Notice } from "@/app/notice"
import { readGithub } from "@/lib/github"
import { PortfolioTemplate } from "@/templates"
import { DetailsScreen } from "@/templates/details"
import { Gallery } from "@/templates/gallery"

// The title and the page both need the person, so one visit reads GitHub once.
const read = cache(readGithub)

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  const person = await read((await params).username)
  if (person === "missing") return { title: "Page not found" }
  if (person === "busy") return { title: "GitHub is not answering", robots: { index: false } }
  const { name, username, bio, avatar_url } = person.profile
  const title = name || username, description = bio || `Projects and experience of ${title}.`
  return { title: { absolute: title }, description, openGraph: { type: "profile", title, description, images: [avatar_url] } }
}

export default async function PersonPage({ params, searchParams }: PageProps<"/[username]">) {
  const [{ username }, { template, preview }] = await Promise.all([params, searchParams])
  const person = await read(username)
  if (person === "missing") notFound()
  if (person === "busy") return <Notice title="GitHub is not answering right now" retry>
    Your details are safe in this browser. Wait a few minutes, then try again.
  </Notice>
  if (template === "details") return <DetailsScreen data={person}/>
  if (template === "gallery") return <Gallery data={person}/>
  return <PortfolioTemplate data={person} template={typeof template === "string" ? template : undefined} preview={preview === "1"}/>
}
