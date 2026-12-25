import Link from "next/link"
import type { ReactNode } from "react"
import styles from "./notice.module.css"

/** A whole page for when there is nothing to show. An empty href loads the same address again. */
export function Notice({ title, retry, children }: { title: string, retry?: boolean, children: ReactNode }) {
  return <main className={styles.page}>
    <h1>{title}</h1>
    <p>{children}</p>
    <div>{retry && <a href="">Try again</a>}<Link href="/">Go to the start</Link></div>
  </main>
}
