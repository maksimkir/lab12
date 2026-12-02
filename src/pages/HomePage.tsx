import { Link } from 'react-router'
import { plural } from '../shared/lib/format'
import { useActiveApplicationsCount } from '../features/adoption/model/applicationsStore'
import { useFavoritesCount } from '../features/favorites/model/favoritesStore'
import { usePets } from '../features/pets/model/usePets'
import PetGrid, { PetGridSkeleton } from '../features/pets/ui/PetGrid'
import { sortPets } from '../features/pets/model/catalog'
import './HomePage.scss'

const STEPS = [
  { icon: '🔍', title: 'Знайдіть', text: 'Фільтруйте каталог за видом, розміром і характером.' },
  { icon: '♥', title: 'Збережіть', text: 'Додавайте улюбленців в обране, щоб порівняти пізніше.' },
  { icon: '📝', title: 'Подайте заявку', text: 'Заповніть коротку форму та оберіть дату знайомства.' },
]

/** Головна: короткий вступ, швидкі переходи в каталог з query params, підбірка тварин. */
function HomePage() {
  const favoritesCount = useFavoritesCount()
  const applicationsCount = useActiveApplicationsCount()
  const { pets, isPending, isError } = usePets('all')
  // "Довгожителі" — детермінована підбірка з кешованого каталогу (без окремого запиту)
  const featured = sortPets(pets, 'lifespan-desc').slice(0, 4)

  return (
    <div className="home-page">
      <section className="home-page__hero">
        <p className="home-page__eyebrow">Притулок онлайн</p>
        <h1 className="home-page__title">Знайдіть друга, який чекає саме на вас</h1>
        <p className="home-page__lead">
          {isPending || isError
            ? 'Собаки та коти різних порід шукають дім.'
            : `${pets.length} ${plural(pets.length, ['порода', 'породи', 'порід'])} собак і котів шукають дім.`}
        </p>
        <div className="home-page__cta">
          <Link to="/pets" className="button button--primary button--block">
            Переглянути каталог
          </Link>
          <Link to="/pets?species=dog" className="button button--block">
            🐶 Собаки
          </Link>
          <Link to="/pets?species=cat" className="button button--block">
            🐱 Коти
          </Link>
        </div>
      </section>

      {(favoritesCount > 0 || applicationsCount > 0) && (
        <section className="home-page__stats" aria-label="Ваша активність">
          <Link to="/favorites" className="home-page__stat">
            <strong>{favoritesCount}</strong> в обраному
          </Link>
          <Link to="/applications" className="home-page__stat">
            <strong>{applicationsCount}</strong> {plural(applicationsCount, ['активна заявка', 'активні заявки', 'активних заявок'])}
          </Link>
        </section>
      )}

      <section className="home-page__section" aria-labelledby="steps-title">
        <h2 className="home-page__section-title" id="steps-title">
          Як це працює
        </h2>
        <ol className="home-page__steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="home-page__step">
              <span className="home-page__step-icon" aria-hidden="true">
                {step.icon}
              </span>
              <div>
                <h3>
                  {index + 1}. {step.title}
                </h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {!isError && (
        <section className="home-page__section" aria-labelledby="featured-title">
          <div className="home-page__section-head">
            <h2 className="home-page__section-title" id="featured-title">
              Довгожителі
            </h2>
            <Link to="/pets?sort=lifespan-desc">Усі →</Link>
          </div>
          {isPending ? <PetGridSkeleton count={4} /> : <PetGrid pets={featured} />}
        </section>
      )}
    </div>
  )
}

export default HomePage
