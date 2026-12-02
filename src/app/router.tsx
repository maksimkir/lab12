import { createBrowserRouter, type LoaderFunctionArgs } from 'react-router'
import { petDetailQuery, petImagesQuery, petListQuery } from '../features/pets/model/petQueries'
import { parseCatalogParams } from '../features/pets/model/catalog'
import HomePage from '../pages/HomePage'
import NotFoundPage from '../pages/NotFoundPage'
import RouteErrorPage from '../pages/RouteErrorPage'
import StatusMessage from '../shared/ui/StatusMessage'
import AppLayout from './layout/AppLayout'
import { queryClient } from './queryClient'

/**
 * Data Mode router.
 *
 * /                    Головна
 * /pets                Каталог (query params: species, q, size, sort, page)
 * /pets/:petId         Деталі тварини (route param)
 * /adopt/:petId        Форма заявки (route param)
 * /favorites           Обране
 * /applications        Мої заявки (query param: status)
 * /profile             Профіль заявника
 * *                    404
 *
 * Сторінки, крім головної, — lazy (окремі chunks). Loaders не блокують перехід:
 * вони лише запускають prefetch у кеш TanStack Query (prefetchQuery не кидає помилок),
 * а стани loading/error показує сама сторінка через useQuery.
 */

function prefetchCatalog({ request }: LoaderFunctionArgs) {
  const { species } = parseCatalogParams(new URL(request.url).searchParams)
  const list = species === 'all' ? (['dog', 'cat'] as const) : [species]
  for (const item of list) void queryClient.prefetchQuery(petListQuery(item))
  return null
}

function prefetchPet({ params }: LoaderFunctionArgs) {
  const petId = params.petId ?? ''
  void queryClient.prefetchQuery(petDetailQuery(queryClient, petId))
  void queryClient.prefetchQuery(petImagesQuery(petId))
  return null
}

function prefetchPetDetail({ params }: LoaderFunctionArgs) {
  void queryClient.prefetchQuery(petDetailQuery(queryClient, params.petId ?? ''))
  return null
}

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      Component: AppLayout,
      ErrorBoundary: RouteErrorPage,
      HydrateFallback: () => <StatusMessage variant="loading">Завантаження…</StatusMessage>,
      children: [
        {
          // pathless route: помилки сторінок показуються всередині layout (навігація лишається)
          ErrorBoundary: RouteErrorPage,
          children: [
            { index: true, Component: HomePage },
            {
              path: 'pets',
              loader: prefetchCatalog,
              lazy: async () => ({ Component: (await import('../features/pets/pages/PetsPage')).default }),
            },
            {
              path: 'pets/:petId',
              loader: prefetchPet,
              lazy: async () => ({ Component: (await import('../features/pets/pages/PetDetailsPage')).default }),
            },
            {
              path: 'adopt/:petId',
              loader: prefetchPetDetail,
              lazy: async () => ({ Component: (await import('../features/adoption/pages/AdoptPage')).default }),
            },
            {
              path: 'favorites',
              lazy: async () => ({ Component: (await import('../features/favorites/pages/FavoritesPage')).default }),
            },
            {
              path: 'applications',
              lazy: async () => ({
                Component: (await import('../features/adoption/pages/ApplicationsPage')).default,
              }),
            },
            {
              path: 'profile',
              lazy: async () => ({ Component: (await import('../features/profile/pages/ProfilePage')).default }),
            },
            { path: '*', Component: NotFoundPage },
          ],
        },
      ],
    },
  ],
  { basename },
)
