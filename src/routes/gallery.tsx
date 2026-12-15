import { createFileRoute, redirect } from '@tanstack/react-router'

/** Public Gallery browsing now lives on Salon category portfolios. Keep assets; redirect visitors. */
export const Route = createFileRoute('/gallery')({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search.category === 'string' ? search.category : 'all',
  }),
  beforeLoad: () => {
    throw redirect({ to: '/services', search: { category: 'all', gallery: undefined } })
  },
  component: () => null,
})
