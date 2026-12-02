import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from '../../../shared/model/toastStore'
import ConfirmDialog from '../../../shared/ui/ConfirmDialog'
import StatusMessage from '../../../shared/ui/StatusMessage'
import { useApplicationsStore } from '../model/applicationsStore'
import { STATUS_LABELS, type AdoptionApplication, type ApplicationStatus } from '../model/types'
import ApplicationCard from '../ui/ApplicationCard'
import './ApplicationsPage.scss'

type StatusFilter = ApplicationStatus | 'all'
const FILTERS: StatusFilter[] = ['all', 'submitted', 'withdrawn']
const FILTER_LABELS: Record<StatusFilter, string> = { all: 'Усі', ...STATUS_LABELS }

type PendingAction = { type: 'withdraw' | 'delete'; application: AdoptionApplication } | null

/** /applications?status= — історія заявок (client-owned state із persist). */
function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status') as StatusFilter | null
  const filter: StatusFilter = statusParam && FILTERS.includes(statusParam) ? statusParam : 'all'

  const applications = useApplicationsStore((state) => state.applications)
  const withdraw = useApplicationsStore((state) => state.withdraw)
  const restore = useApplicationsStore((state) => state.restore)
  const remove = useApplicationsStore((state) => state.remove)
  const [pending, setPending] = useState<PendingAction>(null)

  const visible = filter === 'all' ? applications : applications.filter((item) => item.status === filter)
  const countBy = (status: StatusFilter) =>
    status === 'all' ? applications.length : applications.filter((item) => item.status === status).length

  const confirm = () => {
    if (!pending) return
    const { type, application } = pending
    if (type === 'withdraw') {
      withdraw(application.id)
      toast(`Заявку ${application.reference} відкликано`, 'info')
    } else {
      remove(application.id)
      toast(`Заявку ${application.reference} видалено`, 'info')
    }
    setPending(null)
  }

  return (
    <div className="applications-page">
      <header>
        <h1 className="page-title">Мої заявки</h1>
        <p className="page-subtitle">Історія зберігається на цьому пристрої.</p>
      </header>

      {applications.length > 0 && (
        <div className="applications-page__tabs" role="tablist" aria-label="Статус заявок">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={filter === item}
              className={`applications-page__tab${filter === item ? ' applications-page__tab--active' : ''}`}
              onClick={() => setSearchParams(item === 'all' ? {} : { status: item }, { replace: true })}
            >
              {FILTER_LABELS[item]} <span className="applications-page__count">{countBy(item)}</span>
            </button>
          ))}
        </div>
      )}

      {applications.length === 0 ? (
        <StatusMessage
          variant="empty"
          title="Заявок ще немає"
          actions={
            <Link to="/pets" className="button button--primary button--small">
              Знайти друга
            </Link>
          }
        >
          Оберіть тварину в каталозі й подайте заявку на адопцію.
        </StatusMessage>
      ) : visible.length === 0 ? (
        <StatusMessage variant="empty">Немає заявок зі статусом «{FILTER_LABELS[filter]}».</StatusMessage>
      ) : (
        <ul className="applications-page__list">
          {visible.map((application) => (
            <li key={application.id}>
              <ApplicationCard
                application={application}
                onWithdraw={(item) => setPending({ type: 'withdraw', application: item })}
                onDelete={(item) => setPending({ type: 'delete', application: item })}
                onRestore={(item) => {
                  restore(item.id)
                  toast(`Заявку ${item.reference} поновлено`)
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={pending?.type === 'delete' ? 'Видалити заявку?' : 'Відкликати заявку?'}
        confirmLabel={pending?.type === 'delete' ? 'Видалити' : 'Відкликати'}
        danger
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      >
        {pending?.type === 'delete'
          ? `Заявку ${pending.application.reference} буде видалено з історії без можливості відновлення.`
          : `Притулок отримає повідомлення, що ви більше не претендуєте на «${pending?.application.pet.name ?? ''}».`}
      </ConfirmDialog>
    </div>
  )
}

export default ApplicationsPage
