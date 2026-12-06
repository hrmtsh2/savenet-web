import type { NextAuthOptions } from "next-auth"
import CognitoProvider from "next-auth/providers/cognito"
import { query } from "@/lib/db"

export const authOptions: NextAuthOptions = {
  providers: [
    CognitoProvider({
      clientId: process.env.COGNITO_CLIENT_ID!,
      clientSecret: process.env.COGNITO_CLIENT_SECRET!,
      issuer: process.env.COGNITO_ISSUER!,
      authorization: {
        params: {
          prompt: "login"
        }
      }
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      const cognitoProfile = profile as { sub?: string; email?: string; "cognito:username"?: string } | undefined
      // On initial sign-in, `account`/`profile` are populated. Cognito's
      // `sub` claim is the stable, unique user identifier - persist it on
      // the token so it's available on every subsequent request without
      // re-hitting Cognito.
      if (account && cognitoProfile?.sub) {
        token.sub = cognitoProfile.sub

        // Upsert the user row keyed by Cognito sub. Idempotent - safe to run
        // on every sign-in.
        await query(
          `INSERT INTO users (id, email, cognito_username)
           VALUES ($1, $2, $3)
           ON CONFLICT (id) DO UPDATE
           SET email = EXCLUDED.email,
               cognito_username = COALESCE(EXCLUDED.cognito_username, users.cognito_username)`,
          [cognitoProfile.sub, cognitoProfile.email ?? null, cognitoProfile["cognito:username"] ?? null],
        )
      }
      return token
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        const { rows } = await query<{ id: string }>("SELECT id FROM users WHERE id = $1", [token.sub])
        session.user.id = rows[0]?.id ?? ""
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
}