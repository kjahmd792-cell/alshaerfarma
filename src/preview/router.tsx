import { lazy, Suspense } from "react"
import { Link, Outlet, createRootRoute, createRoute, createRouter } from "@tanstack/react-router"
import { LandingPage } from "@/components/landing/landing-page"
import { Toaster } from "@/components/ui/sonner"

const WholesaleApp = lazy(() => import("@/components/wholesale/wholesale-app").then((module) => ({ default: module.WholesaleApp })))

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster position="top-center" dir="rtl" richColors />
    </>
  ),
  notFoundComponent: () => (
    <main className="landing-section landing-section-head">
      <h2>هذه الصفحة غير موجودة في المعاينة</h2>
      <Link className="landing-cta" to="/">العودة إلى الواجهات</Link>
    </main>
  ),
})

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <LandingPage preview />,
})

function demoRoute<Role extends "company" | "pharmacy" | "driver">(role: Role) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path: role,
    component: () => (
      <Suspense fallback={<p className="landing-section" role="status">جارٍ تحميل واجهة المعاينة…</p>}>
        <WholesaleApp key={role} initialRole={role} />
      </Suspense>
    ),
  })
}

export const previewRouter = createRouter({
  routeTree: rootRoute.addChildren([homeRoute, demoRoute("company"), demoRoute("pharmacy"), demoRoute("driver")]),
})
