"use client"

import { SessionProvider as NextAuthSessionProvider, signOut, useSession } from "next-auth/react"
import { useEffect } from "react"
import { identifyAnalyticsUser } from "@/lib/analytics"

export function SessionProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextAuthSessionProvider refetchInterval={60}>
      <AnalyticsIdentity />
      <RevokedSessionHandler />
      {children}
    </NextAuthSessionProvider>
  )
}

function RevokedSessionHandler() {
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status !== "authenticated" || session?.user?.id) return
    void signOut({ redirect: false }).then(() => window.location.assign("/login"))
  }, [session?.user?.id, status])

  return null
}

function AnalyticsIdentity() {
  const { data: session } = useSession()

  useEffect(() => {
    if (session?.user?.id) identifyAnalyticsUser(session.user.id)
  }, [session?.user?.id])

  return null
}