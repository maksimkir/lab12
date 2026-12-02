import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage, isNotFoundError } from '../../../shared/api/errors'
import SmartImage from '../../../shared/ui/SmartImage'
import StatusMessage from '../../../shared/ui/StatusMessage'
import { usePet } from '../../pets/model/usePet'
import { SPECIES_LABELS } from '../../pets/model/types'
import { useProfileStore } from '../../profile/model/profileStore'
import { useActiveApplication } from '../model/applicationsStore'
import type { AdoptionFormData } from '../model/schema'
import { useSubmitApplication } from '../model/useSubmitApplication'
import AdoptionForm from '../ui/AdoptionForm'
import './AdoptPage.scss'

/** /adopt/:petId — доменна операція: подання заявки на адопцію (mutation). */
function AdoptPage() {
  const { petId = '' } = useParams()
  const navigate = useNavigate()
  const { data: pet, isPending, isError, error, refetch } = usePet(petId)
  const profile = useProfileStore((state) => state.profile)
  const activeApplication = useActiveApplication(petId)
  const submit = useSubmitApplication()

  if (isPending) return <StatusMessage variant="loading">Готуємо форму заявки…</StatusMessage>

  if (isError) {
    const notFound = isNotFoundError(error)
    return (
      <StatusMessage
        variant={notFound ? 'empty' : 'error'}
        title={notFound ? 'Тварину не знайдено' : 'Не вдалося завантажити дані'}
        onRetry={notFound ? undefined : () => void refetch()}
        actions={
          <Link to="/pets" className="button button--small">
            До каталогу
          </Link>
        }
      >
        {notFound ? 'Неможливо подати заявку на неіснуючу тварину.' : getErrorMessage(error)}
      </StatusMessage>
    )
  }

  if (activeApplication && !submit.isSuccess) {
    return (
      <StatusMessage
        variant="success"
        title="Заявку вже подано"
        actions={
          <Link to="/applications" className="button button--small button--primary">
            Мої заявки
          </Link>
        }
      >
        Заявка {activeApplication.reference} на «{pet.name}» уже в роботі. Щоб подати нову, спершу відкличте попередню.
      </StatusMessage>
    )
  }

  const petSnapshot = { id: pet.id, name: pet.name, species: pet.species, imageUrl: pet.imageUrl }

  const handleSubmit = (form: AdoptionFormData) => {
    submit.mutate({ pet: petSnapshot, form }, { onSuccess: () => navigate('/applications') })
  }

  return (
    <div className="adopt-page">
      <Link to={`/pets/${pet.id}`} className="adopt-page__back">
        ← {pet.name}
      </Link>

      <header className="adopt-page__header">
        <SmartImage src={pet.imageUrl} alt="" className="adopt-page__avatar" fallback="🐾" eager />
        <div>
          <h1 className="page-title">Заявка на адопцію</h1>
          <p className="page-subtitle">
            {SPECIES_LABELS[pet.species]} · {pet.name}
          </p>
        </div>
      </header>

      {!profile && (
        <StatusMessage variant="empty" compact>
          Порада: заповніть <Link to="/profile">профіль</Link>, щоб контакти підставлялися автоматично.
        </StatusMessage>
      )}

      {submit.isError && (
        <StatusMessage
          variant="error"
          compact
          title="Заявку не надіслано"
          // повтор mutation з тими самими даними, що й остання спроба
          onRetry={() => submit.variables && submit.mutate(submit.variables, { onSuccess: () => navigate('/applications') })}
          retryLabel="Надіслати ще раз"
        >
          {getErrorMessage(submit.error)} Дані форми збережено.
        </StatusMessage>
      )}

      <AdoptionForm petName={pet.name} profile={profile} isSubmitting={submit.isPending} onSubmit={handleSubmit} />
    </div>
  )
}

export default AdoptPage
