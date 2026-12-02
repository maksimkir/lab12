import { toast } from '../../../shared/model/toastStore'
import { useFavoritesStore, useIsFavorite } from '../model/favoritesStore'
import './FavoriteButton.scss'

interface FavoriteButtonProps {
  petId: string
  petName: string
  /** 'icon' — кругла кнопка на картці, 'full' — кнопка з текстом на сторінці деталей. */
  appearance?: 'icon' | 'full'
}

function FavoriteButton({ petId, petName, appearance = 'icon' }: FavoriteButtonProps) {
  const isFavorite = useIsFavorite(petId)
  const toggle = useFavoritesStore((state) => state.toggle)

  const handleClick = () => {
    toggle(petId)
    toast(isFavorite ? `«${petName}» прибрано з обраного` : `«${petName}» додано в обране`, 'info')
  }

  const label = isFavorite ? `Прибрати «${petName}» з обраного` : `Додати «${petName}» в обране`

  return (
    <button
      type="button"
      className={`favorite-button favorite-button--${appearance}${isFavorite ? ' favorite-button--active' : ''}`}
      onClick={handleClick}
      aria-pressed={isFavorite}
      aria-label={appearance === 'icon' ? label : undefined}
      title={label}
    >
      <span className="favorite-button__icon" aria-hidden="true">
        {isFavorite ? '♥' : '♡'}
      </span>
      {appearance === 'full' && <span>{isFavorite ? 'В обраному' : 'В обране'}</span>}
    </button>
  )
}

export default FavoriteButton
