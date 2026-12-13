import { Suspense, createElement, isValidElement } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAuth } from './app/providers/AuthProvider'
import AppShell from './layouts/AppShell/AppShell'
import { AlarmProvider } from './app/providers/AlarmProvider'
import { publicRoutes, protectedRoutes } from './app/routes'
import LoadingState from './shared/components/LoadingState'

// A route's `element` may be a component (lazy or function) or an already
// built JSX element (e.g. <Navigate />, <NotFound />). Normalize both forms
// before handing it to react-router.
function renderRouteElement(element) {
  return isValidElement(element) ? element : createElement(element)
}

function AppRoutes({ routes, isProtected }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        {routes.map((route) =>
          route.children ? (
            <Route
              key={route.path}
              path={route.path}
              element={renderRouteElement(route.element)}
            >
              {route.children.map((child) => (
                <Route
                  key={child.path || 'index'}
                  index={child.index}
                  path={child.path}
                  element={renderRouteElement(child.element)}
                />
              ))}
            </Route>
          ) : (
            <Route
              key={route.path}
              path={route.path}
              element={renderRouteElement(route.element)}
            />
          )
        )}
      </Routes>
    </Suspense>
  )
}

function App() {
  const { user } = useAuth()

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      {!user ? (
        <AppRoutes routes={publicRoutes} isProtected={false} />
      ) : (
        <AlarmProvider>
          <AppShell>
            <AppRoutes routes={protectedRoutes} isProtected />
          </AppShell>
        </AlarmProvider>
      )}
    </BrowserRouter>
  )
}

export default App
