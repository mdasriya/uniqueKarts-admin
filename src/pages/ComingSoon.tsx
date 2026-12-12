import { Link } from 'react-router'

interface ComingSoonProps {
  title: string
}

export default function ComingSoon({ title }: ComingSoonProps) {
  return (
    <div>
      <Link
        to="/"
        className="inline-flex items-center gap-1 font-body-sm text-body-sm text-secondary hover:text-on-surface transition-colors mb-6"
      >
        <span className="text-[16px]">←</span>
        Back to Dashboard
      </Link>
      <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
        {title}
      </h1>
      <p className="mt-2 font-body-sm text-body-sm text-secondary">
        This page is not yet implemented.
      </p>
    </div>
  )
}
