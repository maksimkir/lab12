import { useState } from 'react'
import { Link } from 'react-router'
import { getErrorMessage } from '../../../shared/api/errors'
import { toast } from '../../../shared/model/toastStore'
import ConfirmDialog from '../../../shared/ui/ConfirmDialog'
import StatusMessage from '../../../shared/ui/StatusMessage'
import { usePreferencesStore } from '../../preferences/model/preferencesStore'
import { usePets } from '../../pets/model/usePets'
import PetGrid, { PetGridSkeleton } from '../../pets/ui/PetGrid'
import { useFavoritesStore } from '../model/favoritesStore'
import './FavoritesPage.scss'

/**
 * /favorites — поєднання client state (id обраних у Zustand) і server state (дані тварин із кешу Query).
 */
function FavoritesPage() {
  const ids = useFavoritesStore((state) => state.ids)
  const clear = useFavoritesStore((state) => state.clear)
  const view = usePreferencesStore((state) => state.catalogView)
  const [confirmOpen, setConfirmOpen] = useState(false)
  // завантажуємо лише ті види, які є в обраному
  const species = ids.some((id) => id.startsWith('dog-'))
    ? ids.some((id) => id.startsWith('cat-'))
      ? 'all'
      : 'dog'
    : 'cat'
  const { pets, isPending, isError, error, retry } = usePets(species)

  // порядок — як в обраному (останні додані — першими)
  const byId = new Map(pets.map((pet) => [pet.id, pet]))
  const favorites = ids.flatMap((id) => byId.get(id) ?? [])

  const header = (
    <header className="favorites-page__header">
      <div>
        <h1 className="page-title">Обране</h1>
        <p className="page-subtitle">Тварини, яких ви відмітили сердечком.</p>
      </div>
      {ids.length > 0 && (
        <button type="button" className="button button--small button--danger" onClick={() => setConfirmOpen(true)}>
          Очистити
        </button>
      )}
    </header>
  )

  const renderContent = () => {
    if (ids.length === 0) {
      return (
        <StatusMessage
          variant="empty"
          title="Тут поки порожньо"
          actions={
            <Link to="/pets" className="button button--primary button--small">
              До каталогу
            </Link>
          }
        >
          Натисніть ♡ на картці тварини, щоб зберегти її тут.
        </StatusMessage>
      )
    }
    if (isPending) return <PetGridSkeleton count={Math.min(ids.length, 6)} />
    if (isError && favorites.length === 0) {
      return (
        <StatusMessage variant="error" title="Не вдалося завантажити обране" onRetry={retry}>
          {getErrorMessage(error)}
        </StatusMessage>
      )
    }
    return <PetGrid pets={favorites} view={view} />
  }

  return (
    <div className="favorites-page">
      {header}
      {renderContent()}
      <ConfirmDialog
        open={confirmOpen}
        title="Очистити обране?"
        confirmLabel="Очистити"
        danger
        onConfirm={() => {
          clear()
          setConfirmOpen(false)
          toast('Обране очищено', 'info')
        }}
        onCancel={() => setConfirmOpen(false)}
      >
        Буде прибрано {ids.length} тварин зі списку обраного.
      </ConfirmDialog>
    </div>
  )
}

export default FavoritesPage
