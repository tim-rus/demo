import { createBrowserRouter } from 'react-router'
import { BaseLayout } from '@/layouts/BaseLayout'
import { HomePage } from '@/pages/HomePage'
import { SecondPage } from '@/pages/SecondPage'

export const router = createBrowserRouter([
  {
    element: <BaseLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/second', element: <SecondPage /> },
    ],
  },
])
