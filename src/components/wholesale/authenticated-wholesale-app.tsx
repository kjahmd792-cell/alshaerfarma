import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { CompanyInvitesPanel } from "@/components/wholesale/company/company-invites-panel"
import { supabase } from "@/integrations/supabase/client"
import type { Account } from "@/lib/account.functions"
import { WholesaleApp } from "./wholesale-app"

export function AuthenticatedWholesaleApp({ account }: { account: Exclude<Account, { kind: "none" }> }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const companyOwner = account.kind === "company" && account.memberRole === "owner"
  const initialDemoRole = account.kind === "company" && account.memberRole !== "driver" ? account.memberRole : undefined

  async function signOut() {
    await queryClient.cancelQueries()
    queryClient.clear()
    await supabase.auth.signOut()
    await navigate({ to: "/sign-in", replace: true })
  }

  return <WholesaleApp
    initialRole={account.kind}
    {...(initialDemoRole ? { initialDemoRole } : {})}
    account={account}
    onSignOut={signOut}
    companyInvites={companyOwner ? <CompanyInvitesPanel /> : null}
  />
}
