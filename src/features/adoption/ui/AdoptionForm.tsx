import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import FormField from '../../../shared/ui/FormField'
import { fieldA11y } from '../../../shared/ui/fieldA11y'
import { HOUSING_LABELS, type Profile } from '../../profile/model/schema'
import {
  EXPERIENCE_LABELS,
  adoptionSchema,
  maxVisitDate,
  toDateInputValue,
  type AdoptionFormData,
  type AdoptionFormValues,
} from '../model/schema'
import './AdoptionForm.scss'

interface AdoptionFormProps {
  petName: string
  profile: Profile | null
  isSubmitting: boolean
  onSubmit: (data: AdoptionFormData) => void
}

function defaultValues(profile: Profile | null): AdoptionFormValues {
  return {
    fullName: profile?.fullName ?? '',
    email: profile?.email ?? '',
    phone: profile?.phone ?? '',
    city: profile?.city ?? '',
    housing: profile?.housing ?? 'apartment',
    hasOtherPets: profile?.hasOtherPets ?? false,
    otherPetsInfo: '',
    experience: 'none',
    visitDate: '',
    motivation: '',
    agreeToTerms: false,
    saveToProfile: !profile,
  }
}

/**
 * Форма заявки на адопцію: React Hook Form + Zod.
 * Контакти підставляються з профілю (client state), валідація — схема adoptionSchema.
 */
function AdoptionForm({ petName, profile, isSubmitting, onSubmit }: AdoptionFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AdoptionFormValues, unknown, AdoptionFormData>({
    resolver: zodResolver(adoptionSchema),
    defaultValues: defaultValues(profile),
    mode: 'onTouched',
  })

  // eslint-disable-next-line react-hooks/incompatible-library -- watch з RHF навмисно
  const hasOtherPets = watch('hasOtherPets')
  const motivationLength = watch('motivation').length

  return (
    <form className="adoption-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* fieldset disabled блокує всі поля під час відправки */}
      <fieldset className="adoption-form__fieldset" disabled={isSubmitting}>
        <legend className="adoption-form__legend">Контактні дані</legend>
        <div className="adoption-form__grid">
          <FormField id="fullName" label="Ім’я та прізвище" error={errors.fullName?.message} required>
            <input
              className="field__control"
              autoComplete="name"
              {...fieldA11y('fullName', errors.fullName?.message)}
              {...register('fullName')}
            />
          </FormField>
          <FormField id="email" label="Email" error={errors.email?.message} required>
            <input
              className="field__control"
              type="email"
              inputMode="email"
              autoComplete="email"
              {...fieldA11y('email', errors.email?.message)}
              {...register('email')}
            />
          </FormField>
          <FormField id="phone" label="Телефон" error={errors.phone?.message} hint="+380 67 123 45 67" required>
            <input
              className="field__control"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              {...fieldA11y('phone', errors.phone?.message, 'hint')}
              {...register('phone')}
            />
          </FormField>
          <FormField id="city" label="Місто" error={errors.city?.message} required>
            <input
              className="field__control"
              autoComplete="address-level2"
              {...fieldA11y('city', errors.city?.message)}
              {...register('city')}
            />
          </FormField>
        </div>
      </fieldset>

      <fieldset className="adoption-form__fieldset" disabled={isSubmitting}>
        <legend className="adoption-form__legend">Умови утримання</legend>
        <div className="adoption-form__grid">
          <FormField id="housing" label="Житло" error={errors.housing?.message} required>
            <select className="field__control" {...fieldA11y('housing', errors.housing?.message)} {...register('housing')}>
              {Object.entries(HOUSING_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="experience" label="Досвід" error={errors.experience?.message} required>
            <select
              className="field__control"
              {...fieldA11y('experience', errors.experience?.message)}
              {...register('experience')}
            >
              {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <label className="field__check">
          <input type="checkbox" {...register('hasOtherPets')} />
          <span>Вдома вже є інші тварини</span>
        </label>
        {hasOtherPets && (
          <FormField id="otherPetsInfo" label="Які саме?" error={errors.otherPetsInfo?.message} required>
            <input
              className="field__control"
              placeholder="Наприклад: кіт, 5 років"
              {...fieldA11y('otherPetsInfo', errors.otherPetsInfo?.message)}
              {...register('otherPetsInfo')}
            />
          </FormField>
        )}
      </fieldset>

      <fieldset className="adoption-form__fieldset" disabled={isSubmitting}>
        <legend className="adoption-form__legend">Знайомство</legend>
        <FormField
          id="visitDate"
          label="Бажана дата знайомства"
          error={errors.visitDate?.message}
          hint="Протягом найближчих 60 днів"
          required
        >
          <input
            className="field__control"
            type="date"
            min={toDateInputValue(new Date())}
            max={maxVisitDate()}
            {...fieldA11y('visitDate', errors.visitDate?.message, 'hint')}
            {...register('visitDate')}
          />
        </FormField>
        <FormField
          id="motivation"
          label={`Чому ви хочете забрати «${petName}»?`}
          error={errors.motivation?.message}
          hint={`${motivationLength}/1000, мінімум 30 символів`}
          required
        >
          <textarea
            className="field__control"
            rows={5}
            {...fieldA11y('motivation', errors.motivation?.message, 'hint')}
            {...register('motivation')}
          />
        </FormField>
      </fieldset>

      <fieldset className="adoption-form__fieldset" disabled={isSubmitting}>
        <legend className="visually-hidden">Підтвердження</legend>
        <label className="field__check">
          <input type="checkbox" aria-invalid={errors.agreeToTerms ? true : undefined} {...register('agreeToTerms')} />
          <span>Погоджуюсь з умовами адопції та домашнім візитом волонтера</span>
        </label>
        {errors.agreeToTerms && (
          <span className="field__error" role="alert">
            {errors.agreeToTerms.message}
          </span>
        )}
        <label className="field__check">
          <input type="checkbox" {...register('saveToProfile')} />
          <span>Зберегти контакти в профіль для наступних заявок</span>
        </label>
      </fieldset>

      <button type="submit" className="button button--primary button--block adoption-form__submit" disabled={isSubmitting}>
        {isSubmitting && <span className="button__spinner" aria-hidden="true" />}
        {isSubmitting ? 'Надсилаємо заявку…' : 'Надіслати заявку'}
      </button>
    </form>
  )
}

export default AdoptionForm
