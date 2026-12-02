import { useMemo } from 'react'
import { useLocation } from 'react-router'
import { getErrorMessage } from '../../../shared/api/errors'
import { plural } from '../../../shared/lib/format'
import Pagination from '../../../shared/ui/Pagination'
import StatusMessage from '../../../shared/ui/StatusMessage'
import { usePreferencesStore } from '../../preferences/model/preferencesStore'
import { DEFAULT_CATALOG_PARAMS, selectCatalogPage } from '../model/catalog'
import { useCatalogParams } from '../model/useCatalogParams'
import { usePets } from '../model/usePets'
import CatalogFilters from '../ui/CatalogFilters'
import PetGrid, { PetGridSkeleton } from '../ui/PetGrid'
import './PetsPage.scss'

/**
 * /pets?species=&q=&size=&sort=&page=
 * Дані — server state (TanStack Query), фільтри — у URL, вигляд каталогу — у Zustand.
 */
function PetsPage() {
  const { params, update, reset } = useCatalogParams()
  const { search } = useLocation()
  const view = usePreferencesStore((state) => state.catalogView)
  const { pets, isPending, isFetching, isError, error, retry } = usePets(params.species)

  const page = useMemo(() => selectCatalogPage(pets, params), [pets, params])

  const activeCount = [
    params.q !== DEFAULT_CATALOG_PARAMS.q,
    params.size !== DEFAULT_CATALOG_PARAMS.size,
    params.sort !== DEFAULT_CATALOG_PARAMS.sort,
  ].filter(Boolean).length

  const changePage = (nextPage: number) => {
    update({ page: nextPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderContent = () => {
    if (isPending) return <PetGridSkeleton />

    // помилка без даних — повноекранний стан; якщо частина даних є (один вид завантажився),
    // показуємо їх і компактне повідомлення з повтором
    if (isError && pets.length === 0) {
      return (
        <StatusMessage variant="error" title="Не вдалося завантажити каталог" onRetry={retry}>
          {getErrorMessage(error)}
        </StatusMessage>
      )
    }

    if (page.total === 0) {
      return (
        <StatusMessage
          variant="empty"
          title="Нікого не знайдено"
          actions={
            <button type="button" className="button button--small" onClick={reset}>
              Скинути фільтри
            </button>
          }
        >
          {params.q ? `За запитом «${params.q}» тварин немає. ` : ''}Спробуйте змінити фільтри.
        </StatusMessage>
      )
    }

    return (
      <>
        {isError && (
          <StatusMessage variant="error" compact onRetry={retry}>
            Частину каталогу не завантажено: {getErrorMessage(error)}
          </StatusMessage>
        )}
        <PetGrid pets={page.items} view={view} backSearch={search} dimmed={isFetching && !isPending} />
        <Pagination page={page.page} totalPages={page.totalPages} onPageChange={changePage} label="Сторінки каталогу" />
      </>
    )
  }

  return (
    <div className="pets-page">
      <header className="pets-page__header">
        <h1 className="page-title">Каталог тварин</h1>
        <p className="page-subtitle" aria-live="polite">
          {isPending
            ? 'Завантаження…'
            : `Знайдено ${page.total} ${plural(page.total, ['порода', 'породи', 'порід'])}`}
        </p>
      </header>

      <CatalogFilters params={params} onChange={update} onReset={reset} activeCount={activeCount} />

      {renderContent()}
    </div>
  )
}

export default PetsPage
