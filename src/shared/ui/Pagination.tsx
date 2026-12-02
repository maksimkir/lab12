import { getPageItems } from '../lib/pagination'
import './Pagination.scss'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  label?: string
}

function Pagination({ page, totalPages, onPageChange, label = 'Сторінки' }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label={label}>
      <button
        type="button"
        className="button button--small pagination__arrow"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Попередня сторінка"
      >
        ←
      </button>

      {/* на мобільному — компактний лічильник, з планшета — номери сторінок */}
      <span className="pagination__info" aria-live="polite">
        {page} / {totalPages}
      </span>
      <ol className="pagination__pages">
        {getPageItems(page, totalPages).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className="pagination__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className={`button button--small pagination__page${item === page ? ' pagination__page--current' : ''}`}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Сторінка ${item}`}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ol>

      <button
        type="button"
        className="button button--small pagination__arrow"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Наступна сторінка"
      >
        →
      </button>
    </nav>
  )
}

export default Pagination
