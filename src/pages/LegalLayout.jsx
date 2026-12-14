import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function LegalLayout({ eyebrow, title, children }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-deep khatam-bg px-6 pb-20 pt-10 text-white sm:px-10">
        <div className="mx-auto max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to Haramain Properties
          </Link>
          <p className="eyebrow mt-16 text-primary-light">{eyebrow}</p>
          <h1 className="mt-4 font-display text-5xl font-medium tracking-tight">{title}</h1>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-6 px-6 py-16 text-muted leading-relaxed sm:px-10 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-ink">
        {children}
      </main>
    </div>
  )
}
