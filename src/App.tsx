import { createBrowserRouter, Link, Outlet, RouterProvider, useRouteError } from 'react-router'
import Home from './pages/Home'
import AddExpense from './pages/AddExpense'

function Layout() {
  return (
    <>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/add">Add Expense</Link>
      </nav>
      <Outlet />
    </>
  )
}

// Minimal route error boundary: a render throw degrades to one legible page, not a blank
// screen. The technical error stays in the console (RVW-041).
export function ErrorPage() {
  const error = useRouteError()
  console.error(error)

  return (
    <main className="app">
      <h1>Something went wrong</h1>
      <p role="alert">The page could not be displayed. Reload, or go back to the dashboard.</p>
      <Link to="/">Back to dashboard</Link>
    </main>
  )
}

// Exported so tests can mount the same routes in a createMemoryRouter.
// eslint-disable-next-line react-refresh/only-export-components
export const routes = [
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/add', element: <AddExpense /> },
    ],
  },
]

const router = createBrowserRouter(routes)

export default function App() {
  return <RouterProvider router={router} />
}
