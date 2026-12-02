import { Link, useLocation, useParams } from 'react-router'
import { getErrorMessage, isNotFoundError } from '../../../shared/api/errors'
import { formatDate, formatRange } from '../../../shared/lib/format'
import Chip from '../../../shared/ui/Chip'
import SmartImage from '../../../shared/ui/SmartImage'
import StatusMessage from '../../../shared/ui/StatusMessage'
import { useActiveApplication } from '../../adoption/model/applicationsStore'
import FavoriteButton from '../../favorites/ui/FavoriteButton'
import { SIZE_LABELS, SPECIES_LABELS } from '../model/types'
import { usePet } from '../model/usePet'
import PetGallery from '../ui/PetGallery'
import TraitBars from '../ui/TraitBars'
import './PetDetailsPage.scss'

/** /pets/:petId — route param визначає, яку тварину показати. */
function PetDetailsPage() {
  const { petId = '' } = useParams()
  const location = useLocation()
  const backSearch = (location.state as { backSearch?: string } | null)?.backSearch ?? ''
  const { data: pet, isPending, isError, error, refetch, isFetching } = usePet(petId)
  const activeApplication = useActiveApplication(petId)

  const backLink = (
    <Link to={`/pets${backSearch}`} className="pet-details__back">
      ← До каталогу
    </Link>
  )

  if (isPending) {
    return (
      <div className="pet-details">
        {backLink}
        <StatusMessage variant="loading">Завантажуємо інформацію про тварину…</StatusMessage>
      </div>
    )
  }

  if (isError) {
    const notFound = isNotFoundError(error)
    return (
      <div className="pet-details">
        {backLink}
        <StatusMessage
          variant={notFound ? 'empty' : 'error'}
          title={notFound ? 'Тварину не знайдено' : 'Не вдалося завантажити дані'}
          onRetry={notFound ? undefined : () => void refetch()}
          retryLabel={isFetching ? 'Завантаження…' : undefined}
          actions={
            notFound && (
              <Link to="/pets" className="button button--small button--primary">
                Перейти до каталогу
              </Link>
            )
          }
        >
          {notFound ? `Запису «${petId}» немає в каталозі.` : getErrorMessage(error)}
        </StatusMessage>
      </div>
    )
  }

  const facts = [
    { label: 'Вид', value: SPECIES_LABELS[pet.species] },
    { label: 'Походження', value: pet.origin ?? 'Невідомо' },
    { label: 'Тривалість життя', value: formatRange(pet.lifeSpan, 'р.') },
    { label: 'Вага', value: formatRange(pet.weightKg, 'кг') },
    { label: 'Розмір', value: pet.size ? SIZE_LABELS[pet.size] : 'Невідомо' },
    ...(pet.group ? [{ label: pet.species === 'dog' ? 'Група' : 'Утримання', value: pet.group }] : []),
  ]

  return (
    <article className="pet-details">
      {backLink}

      <div className="pet-details__hero">
        <SmartImage
          src={pet.imageUrl}
          alt={pet.name}
          fallback={pet.species === 'dog' ? '🐶' : '🐱'}
          className="pet-details__image"
          eager
        />

        <div className="pet-details__summary">
          <div className="pet-details__chips">
            <Chip tone="primary">{SPECIES_LABELS[pet.species]}</Chip>
            {pet.size && <Chip>{SIZE_LABELS[pet.size]}</Chip>}
            {pet.hypoallergenic && <Chip tone="success">Гіпоалергенний</Chip>}
          </div>
          <h1 className="page-title">{pet.name}</h1>
          <p className="pet-details__description">{pet.description}</p>

          {activeApplication && (
            <StatusMessage variant="success" compact>
              Ви вже подали заявку {activeApplication.reference} ({formatDate(activeApplication.createdAt)}).{' '}
              <Link to="/applications">Мої заявки</Link>
            </StatusMessage>
          )}

          {/* на мобільному дії прилипають до низу екрана */}
          <div className="pet-details__actions">
            <FavoriteButton petId={pet.id} petName={pet.name} appearance="full" />
            {activeApplication ? (
              <Link to="/applications" className="button button--primary pet-details__cta">
                Переглянути заявку
              </Link>
            ) : (
              <Link to={`/adopt/${pet.id}`} className="button button--primary pet-details__cta">
                🏡 Подати заявку
              </Link>
            )}
          </div>
        </div>
      </div>

      <section className="pet-details__section" aria-labelledby="facts-title">
        <h2 className="pet-details__section-title" id="facts-title">
          Основне
        </h2>
        <dl className="pet-details__facts">
          {facts.map((fact) => (
            <div key={fact.label} className="pet-details__fact">
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {pet.temperament.length > 0 && (
        <section className="pet-details__section" aria-labelledby="temperament-title">
          <h2 className="pet-details__section-title" id="temperament-title">
            Характер
          </h2>
          <ul className="pet-details__temperament">
            {pet.temperament.map((item) => (
              <li key={item}>
                <Chip tone="muted">{item}</Chip>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pet.traits.length > 0 && (
        <section className="pet-details__section" aria-labelledby="traits-title">
          <h2 className="pet-details__section-title" id="traits-title">
            Оцінки характеру
          </h2>
          <TraitBars traits={pet.traits} />
        </section>
      )}

      <section className="pet-details__section" aria-labelledby="gallery-title">
        <h2 className="pet-details__section-title" id="gallery-title">
          Фото
        </h2>
        {/* dependent query: галерея вмикається, коли дані тварини вже отримано */}
        <PetGallery petId={pet.id} petName={pet.name} enabled={Boolean(pet)} />
      </section>
    </article>
  )
}

export default PetDetailsPage
