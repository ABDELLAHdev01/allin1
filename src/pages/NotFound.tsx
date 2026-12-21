import { Link } from '../lib/router'
import { primaryButton, shell } from '../components/Layout'

export default function NotFound() {
  return (
    <main className={`${shell} flex flex-col items-center pb-12 pt-24 text-center`}>
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.05em]">Page not found</h1>
      <p className="mt-3 max-w-md text-base text-muted">That link does not match any tool yet. Head back and pick one instead.</p>
      <Link href="/" className={`${primaryButton} mt-8 text-sm`}>
        Back to tools
      </Link>
    </main>
  )
}
