import { Link } from 'react-router'
import { formatDate, formatDateTime } from '../../../shared/lib/format'
import Chip from '../../../shared/ui/Chip'
import SmartImage from '../../../shared/ui/SmartImage'
import { HOUSING_LABELS } from '../../profile/model/schema'
import { EXPERIENCE_LABELS } from '../model/schema'
import { STATUS_LABELS, type AdoptionApplication } from '../model/types'
import './ApplicationCard.scss'

interface ApplicationCardProps {
  application: AdoptionApplication
  onWithdraw: (application: AdoptionApplication) => void
  onRestore: (application: AdoptionApplication) => void
  onDelete: (application: AdoptionApplication) => void
}

function ApplicationCard({ application, onWithdraw, onRestore, onDelete }: ApplicationCardProps) {
  const { pet, applicant, status } = application
  const withdrawn = status === 'withdrawn'

  return (
    <article className={`application-card${withdrawn ? ' application-card--withdrawn' : ''}`}>
      <div className="application-card__head">
        <SmartImage src={pet.imageUrl} alt="" className="application-card__avatar" fallback="🐾" />
        <div className="application-card__title-wrap">
          <h2 className="application-card__title">
            <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
          </h2>
          <p className="application-card__meta">
            № {application.reference} · {formatDateTime(application.createdAt)}
          </p>
        </div>
        <Chip tone={withdrawn ? 'muted' : 'success'}>{STATUS_LABELS[status]}</Chip>
      </div>

      <dl className="application-card__info">
        <div>
          <dt>Знайомство</dt>
          <dd>{formatDate(application.visitDate)}</dd>
        </div>
        <div>
          <dt>Заявник</dt>
          <dd>{applicant.fullName}</dd>
        </div>
      </dl>

      <details className="application-card__details">
        <summary>Деталі заявки</summary>
        <dl className="application-card__info">
          <div>
            <dt>Контакти</dt>
            <dd>
              {applicant.email}, {applicant.phone}
            </dd>
          </div>
          <div>
            <dt>Місто та житло</dt>
            <dd>
              {applicant.city}, {HOUSING_LABELS[applicant.housing].toLowerCase()}
            </dd>
          </div>
          <div>
            <dt>Досвід</dt>
            <dd>{EXPERIENCE_LABELS[application.experience]}</dd>
          </div>
          <div>
            <dt>Інші тварини</dt>
            <dd>{applicant.hasOtherPets ? applicant.otherPetsInfo : 'Немає'}</dd>
          </div>
        </dl>
        <p className="application-card__motivation">{application.motivation}</p>
      </details>

      <div className="application-card__actions">
        {withdrawn ? (
          <>
            <button type="button" className="button button--small" onClick={() => onRestore(application)}>
              Поновити
            </button>
            <button type="button" className="button button--small button--danger" onClick={() => onDelete(application)}>
              Видалити
            </button>
          </>
        ) : (
          <button type="button" className="button button--small button--danger" onClick={() => onWithdraw(application)}>
            Відкликати
          </button>
        )}
      </div>
    </article>
  )
}

export default ApplicationCard
