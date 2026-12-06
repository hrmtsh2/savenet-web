import { query } from "@/lib/db"

export async function GET(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim()
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } })

  const { rows } = await query<{ email: string | null }>(
    `SELECT es.email
     FROM extension_sessions es
     JOIN users ON users.id = es.user_id
     WHERE es.token = $1 AND es.expires_at > now()`,
    [token],
  )
  if (!rows[0]) return Response.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } })
  return Response.json({ email: rows[0].email }, { headers: { "Cache-Control": "no-store" } })
}
