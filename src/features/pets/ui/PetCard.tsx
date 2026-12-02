import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import Chip from '../../../shared/ui/Chip'
import SmartImage from '../../../shared/ui/SmartImage'
import { formatRange } from '../../../shared/lib/format'
import FavoriteButton from '../../favorites/ui/FavoriteButton'
import type { CatalogView } from '../../preferences/model/preferencesStore'
import { petImagesQuery } from '../model/petQueries'
import { SIZE_LABELS, SPECIES_LABELS, type Pet } from '../model/types'
import './PetCard.scss'

interface PetCardProps {
  pet: Pet
  /** Пошук каталогу, щоб кнопка "Назад" на сторінці деталей повертала до тих самих фільтрів. */
  backSearch?: string
  view?: CatalogView
}

const SPECIES_EMOJI = { dog: '🐶', cat: '🐱' } as const

function PetCard({ pet, backSearch = '', view = 'grid' }: PetCardProps) {
  const queryClient = useQueryClient()

  // prefetch галереї при наведенні/фокусі: на сторінці деталей фото вже будуть у кеші
  const prefetch = () => {
    void queryClient.prefetchQuery(petImagesQuery(pet.id))
  }

  return (
    <article className={`pet-card${view === 'list' ? ' pet-card--row' : ''}`}>
      <Link
        to={`/pets/${pet.id}`}
        state={{ backSearch }}
        className="pet-card__link"
        onMouseEnter={prefetch}
        onFocus={prefetch}
        onTouchStart={prefetch}
      >
        <SmartImage src={pet.imageUrl} alt={pet.name} fallback={SPECIES_EMOJI[pet.species]} className="pet-card__image" />
        <div className="pet-card__body">
          <div className="pet-card__chips">
            <Chip tone="primary">
              {SPECIES_EMOJI[pet.species]} {SPECIES_LABELS[pet.species]}
            </Chip>
            {pet.size && <Chip>{SIZE_LABELS[pet.size]}</Chip>}
            {pet.hypoallergenic && <Chip tone="success">Гіпоалергенний</Chip>}
          </div>
          <h3 className="pet-card__name">{pet.name}</h3>
          <p className="pet-card__meta">
            {pet.origin ?? 'Походження невідоме'} · {formatRange(pet.lifeSpan, 'р.')}
          </p>
          {pet.temperament.length > 0 && (
            <p className="pet-card__temperament">{pet.temperament.slice(0, 3).join(' · ')}</p>
          )}
        </div>
      </Link>
      <div className="pet-card__favorite">
        <FavoriteButton petId={pet.id} petName={pet.name} />
      </div>
    </article>
  )
}

export default PetCard
