function getPageNumbers(current, total) {
  // e.g. 1 … 4 5 [6] 7 8 … 20
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…")
    result.push(p)
  })
  return result
}

function PageButton({ className = "", ...props }) {
  return (
    <button
      {...props}
      className={`min-w-9 rounded border px-3 py-1 text-sm disabled:opacity-40 ${className}`}
    />
  )
}

export default function Pagination({ page, totalPages, onPageChange, disabled }) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-1">
      <PageButton
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1 || disabled}
        aria-label="Previous page"
      >
        ‹
      </PageButton>

      {getPageNumbers(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-2 text-gray-500">…</span>
        ) : (
          <PageButton
            key={p}
            onClick={() => onPageChange(p)}
            disabled={disabled}
            aria-current={p === page ? "page" : undefined}
            className={p === page ? "bg-black text-white" : "bg-white/60"}
          >
            {p}
          </PageButton>
        )
      )}

      <PageButton
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages || disabled}
        aria-label="Next page"
      >
        ›
      </PageButton>
    </nav>
  )
}