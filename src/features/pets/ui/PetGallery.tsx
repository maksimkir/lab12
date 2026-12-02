import { getErrorMessage } from '../../../shared/api/errors'
import SmartImage from '../../../shared/ui/SmartImage'
import StatusMessage from '../../../shared/ui/StatusMessage'
import { usePetImages } from '../model/usePet'
import './PetGallery.scss'

interface PetGalleryProps {
  petId: string
  petName: string
  enabled: boolean
}

/** Галерея — окремий запит зі своїми станами: помилка фото не ламає всю сторінку. */
function PetGallery({ petId, petName, enabled }: PetGalleryProps) {
  const { data: images, isPending, isError, error, refetch, isFetching } = usePetImages(petId, enabled)

  if (isPending) {
    return (
      <StatusMessage variant="loading" compact>
        Завантажуємо фото…
      </StatusMessage>
    )
  }

  if (isError) {
    return (
      <StatusMessage variant="error" compact title="Не вдалося завантажити фото" onRetry={() => void refetch()}>
        {getErrorMessage(error)}
      </StatusMessage>
    )
  }

  if (images.length === 0) {
    return (
      <StatusMessage variant="empty" compact>
        Додаткових фото поки немає.
      </StatusMessage>
    )
  }

  return (
    <ul className={`pet-gallery${isFetching ? ' pet-gallery--fetching' : ''}`}>
      {images.map((image, index) => (
        <li key={image.id} className="pet-gallery__item">
          <a href={image.url} target="_blank" rel="noreferrer" className="pet-gallery__link">
            <SmartImage src={image.url} alt={`${petName}, фото ${index + 1}`} className="pet-gallery__image" />
          </a>
        </li>
      ))}
    </ul>
  )
}

export default PetGallery
