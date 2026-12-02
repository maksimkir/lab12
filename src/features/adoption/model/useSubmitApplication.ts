import { useMutation } from '@tanstack/react-query'
import { toast } from '../../../shared/model/toastStore'
import { useProfileStore } from '../../profile/model/profileStore'
import { adoptionRepository } from '../api/adoptionRepository'
import { useApplicationsStore } from './applicationsStore'
import type { SubmitApplicationInput } from './types'

/**
 * Mutation подання заявки. Після успіху:
 *  - заявка додається в client-owned store "Мої заявки";
 *  - за бажанням користувача контакти зберігаються в профіль;
 *  - показується toast.
 * Запит на сервер не повторюється автоматично (не дублюємо заявку): повтор — кнопкою в UI.
 */
export function useSubmitApplication() {
  const addApplication = useApplicationsStore((state) => state.add)
  const saveProfile = useProfileStore((state) => state.save)

  return useMutation({
    mutationKey: ['applications', 'submit'],
    mutationFn: (input: SubmitApplicationInput) => adoptionRepository.submit(input),
    onSuccess: (application, { form }) => {
      addApplication(application)
      if (form.saveToProfile) {
        saveProfile({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          city: form.city,
          housing: form.housing,
          hasOtherPets: form.hasOtherPets,
        })
      }
      toast(`Заявку ${application.reference} на «${application.pet.name}» надіслано`)
    },
  })
}
