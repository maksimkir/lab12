import { useEffect, useEffectEvent, useState } from 'react'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { usePreferencesStore } from '../../preferences/model/preferencesStore'
import {
  SORT_LABELS,
  type CatalogParams,
  type SizeFilter,
  type SortOption,
  type SpeciesFilter,
} from '../model/catalog'
import { SIZE_LABELS } from '../model/types'
import './CatalogFilters.scss'

interface CatalogFiltersProps {
  params: CatalogParams
  onChange: (changes: Partial<CatalogParams>, options?: { replace?: boolean }) => void
  onReset: () => void
  activeCount: number
}

const SPECIES_OPTIONS: Array<{ value: SpeciesFilter; label: string }> = [
  { value: 'all', label: 'Усі' },
  { value: 'dog', label: '🐶 Собаки' },
  { value: 'cat', label: '🐱 Коти' },
]

/**
 * Панель пошуку, фільтрів і сортування. Значення беруться з URL (params) і пишуться назад у URL.
 * На мобільному додаткові фільтри сховані за кнопкою "Фільтри" (стан у preferencesStore, без persist).
 */
function CatalogFilters({ params, onChange, onReset, activeCount }: CatalogFiltersProps) {
  const filtersOpen = usePreferencesStore((state) => state.filtersOpen)
  const setFiltersOpen = usePreferencesStore((state) => state.setFiltersOpen)
  const view = usePreferencesStore((state) => state.catalogView)
  const setView = usePreferencesStore((state) => state.setCatalogView)

  // локальний стан поля пошуку: URL оновлюється з debounce, щоб не писати історію на кожну літеру
  const [query, setQuery] = useState(params.q)
  const debouncedQuery = useDebouncedValue(query)

  // синхронізація, якщо q змінився ззовні (кнопка "Назад", "Скинути")
  const [syncedQ, setSyncedQ] = useState(params.q)
  if (params.q !== syncedQ) {
    setSyncedQ(params.q)
    setQuery(params.q)
  }

  // useEffectEvent: читає актуальні params/onChange, але ефект запускається лише
  // коли змінилось саме debounced-значення (а не при кожній зміні URL)
  const commitQuery = useEffectEvent((value: string) => {
    if (value.trim() !== params.q) onChange({ q: value.trim() }, { replace: true })
  })

  useEffect(() => {
    commitQuery(debouncedQuery)
  }, [debouncedQuery])

  return (
    <section className="catalog-filters" aria-label="Пошук і фільтри">
      <div className="catalog-filters__top">
        <div className="catalog-filters__search">
          <label htmlFor="catalog-search" className="visually-hidden">
            Пошук за назвою, походженням або характером
          </label>
          <span className="catalog-filters__search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            id="catalog-search"
            type="search"
            className="field__control catalog-filters__search-input"
            placeholder="Порода, країна, характер…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            enterKeyHint="search"
            autoComplete="off"
          />
        </div>
        <button
          type="button"
          className="button catalog-filters__toggle"
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters-panel"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          ⚙︎ Фільтри
          {activeCount > 0 && <span className="catalog-filters__badge">{activeCount}</span>}
        </button>
      </div>

      <div className="catalog-filters__species" role="radiogroup" aria-label="Вид тварини">
        {SPECIES_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={params.species === option.value}
            className={`catalog-filters__segment${params.species === option.value ? ' catalog-filters__segment--active' : ''}`}
            onClick={() => onChange({ species: option.value })}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div
        id="catalog-filters-panel"
        className={`catalog-filters__panel${filtersOpen ? ' catalog-filters__panel--open' : ''}`}
      >
        <div className="field">
          <label className="field__label" htmlFor="catalog-size">
            Розмір
          </label>
          <select
            id="catalog-size"
            className="field__control"
            value={params.size}
            onChange={(event) => onChange({ size: event.target.value as SizeFilter })}
          >
            <option value="all">Будь-який</option>
            {Object.entries(SIZE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="catalog-sort">
            Сортування
          </label>
          <select
            id="catalog-sort"
            className="field__control"
            value={params.sort}
            onChange={(event) => onChange({ sort: event.target.value as SortOption })}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="catalog-filters__actions">
          <div className="catalog-filters__view" role="group" aria-label="Вигляд каталогу">
            <button
              type="button"
              className={`button button--small${view === 'grid' ? ' button--primary' : ''}`}
              aria-pressed={view === 'grid'}
              onClick={() => setView('grid')}
            >
              ▦ Сітка
            </button>
            <button
              type="button"
              className={`button button--small${view === 'list' ? ' button--primary' : ''}`}
              aria-pressed={view === 'list'}
              onClick={() => setView('list')}
            >
              ☰ Список
            </button>
          </div>
          <button type="button" className="button button--ghost button--small" onClick={onReset} disabled={activeCount === 0}>
            Скинути
          </button>
        </div>
      </div>
    </section>
  )
}

export default CatalogFilters
