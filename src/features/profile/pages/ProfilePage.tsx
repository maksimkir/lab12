import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from '../../../shared/model/toastStore'
import ConfirmDialog from '../../../shared/ui/ConfirmDialog'
import FormField from '../../../shared/ui/FormField'
import { fieldA11y } from '../../../shared/ui/fieldA11y'
import { useProfileStore } from '../model/profileStore'
import { HOUSING_LABELS, profileSchema, type Profile, type ProfileFormValues } from '../model/schema'
import './ProfilePage.scss'

const EMPTY_PROFILE: ProfileFormValues = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  housing: 'apartment',
  hasOtherPets: false,
}

/** /profile — друга форма (RHF + Zod): дані заявника, які підставляються у форму заявки. */
function ProfilePage() {
  const profile = useProfileStore((state) => state.profile)
  const save = useProfileStore((state) => state.save)
  const clearProfile = useProfileStore((state) => state.clear)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues, unknown, Profile>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile ?? EMPTY_PROFILE,
    mode: 'onTouched',
  })

  const onSubmit = (data: Profile) => {
    save(data)
    // нові значення стають "чистими" — кнопка збереження знову неактивна
    reset(data)
    toast('Профіль збережено')
  }

  return (
    <div className="profile-page">
      <header>
        <h1 className="page-title">Профіль заявника</h1>
        <p className="page-subtitle">Ці дані автоматично підставляються у форму заявки.</p>
      </header>

      <form className="profile-page__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="profile-page__grid">
          <FormField id="profile-fullName" label="Ім’я та прізвище" error={errors.fullName?.message} required>
            <input
              className="field__control"
              autoComplete="name"
              {...fieldA11y('profile-fullName', errors.fullName?.message)}
              {...register('fullName')}
            />
          </FormField>
          <FormField id="profile-email" label="Email" error={errors.email?.message} required>
            <input
              className="field__control"
              type="email"
              inputMode="email"
              autoComplete="email"
              {...fieldA11y('profile-email', errors.email?.message)}
              {...register('email')}
            />
          </FormField>
          <FormField id="profile-phone" label="Телефон" error={errors.phone?.message} required>
            <input
              className="field__control"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+380 67 123 45 67"
              {...fieldA11y('profile-phone', errors.phone?.message)}
              {...register('phone')}
            />
          </FormField>
          <FormField id="profile-city" label="Місто" error={errors.city?.message} required>
            <input
              className="field__control"
              autoComplete="address-level2"
              {...fieldA11y('profile-city', errors.city?.message)}
              {...register('city')}
            />
          </FormField>
          <FormField id="profile-housing" label="Житло" error={errors.housing?.message} required>
            <select
              className="field__control"
              {...fieldA11y('profile-housing', errors.housing?.message)}
              {...register('housing')}
            >
              {Object.entries(HOUSING_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
          <label className="field__check profile-page__check">
            <input type="checkbox" {...register('hasOtherPets')} />
            <span>Вдома вже є інші тварини</span>
          </label>
        </div>

        <div className="profile-page__actions">
          {profile && (
            <button type="button" className="button button--ghost" onClick={() => setConfirmOpen(true)}>
              Видалити профіль
            </button>
          )}
          <button type="button" className="button" onClick={() => reset()} disabled={!isDirty}>
            Скасувати зміни
          </button>
          <button type="submit" className="button button--primary">
            Зберегти
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Видалити профіль?"
        confirmLabel="Видалити"
        danger
        onConfirm={() => {
          clearProfile()
          reset(EMPTY_PROFILE)
          setConfirmOpen(false)
          toast('Профіль видалено', 'info')
        }}
        onCancel={() => setConfirmOpen(false)}
      >
        Контакти буде прибрано з цього пристрою. Подані заявки залишаться.
      </ConfirmDialog>
    </div>
  )
}

export default ProfilePage
