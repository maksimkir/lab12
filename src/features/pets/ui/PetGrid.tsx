import type { CatalogView } from '../../preferences/model/preferencesStore'
import type { Pet } from '../model/types'
import PetCard from './PetCard'
import './PetGrid.scss'

interface PetGridProps {
  pets: Pet[]
  view?: CatalogView
  backSearch?: string
  /** Приглушити під час фонового оновлення. */
  dimmed?: boolean
}

function PetGrid({ pets, view = 'grid', backSearch, dimmed = false }: PetGridProps) {
  return (
    <ul className={`pet-grid pet-grid--${view}${dimmed ? ' pet-grid--dimmed' : ''}`}>
      {pets.map((pet) => (
        <li key={pet.id} className="pet-grid__item">
          <PetCard pet={pet} view={view} backSearch={backSearch} />
        </li>
      ))}
    </ul>
  )
}

export function PetGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="pet-grid pet-grid--grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="pet-card-skeleton">
          <div className="pet-card-skeleton__image" />
          <div className="pet-card-skeleton__line" />
          <div className="pet-card-skeleton__line pet-card-skeleton__line--short" />
        </li>
      ))}
    </ul>
  )
}

export default PetGrid
