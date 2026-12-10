import { createFileRoute, redirect } from "@tanstack/react-router"
import { useSuspenseQuery } from "@tanstack/react-query"
import { AuthenticatedWholesaleApp } from "@/components/wholesale/authenticated-wholesale-app"
import { accountQueryOptions } from "@/lib/account.functions"

export const Route = createFileRoute("/_authenticated/company")({
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.ensureQueryData(accountQueryOptions())
    if (account.kind !== "company") throw redirect({ to: "/account" })
  },
  head: () => ({
    meta: [
      { title: "تطبيق الشركة | الشاعر للتوزيع الدوائي" },
      { name: "description", content: "إدارة الطلبات والمخزون والصيدليات والتوصيل والفواتير." },
      { property: "og:title", content: "تطبيق الشركة | الشاعر للتوزيع الدوائي" },
      { property: "og:description", content: "إدارة الطلبات والمخزون والصيدليات والتوصيل والفواتير." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
})

function Page() {
  const { data: account } = useSuspenseQuery(accountQueryOptions())
  return account.kind === "company" ? <AuthenticatedWholesaleApp account={account} /> : null
}
