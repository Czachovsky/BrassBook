export function Credit({ className = '' }: { className?: string }) {
  return (
    <p className={`text-center text-xs text-ink-faint ${className}`}>
      © {new Date().getFullYear()}{' '}
      <a
        href="https://mr-creations.pl"
        target="_blank"
        rel="noreferrer"
        className="hover:text-ink-muted"
      >
        mr-creations.pl
      </a>
    </p>
  )
}
