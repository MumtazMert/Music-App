import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { sql } from "@/lib/db"

export async function POST(request: Request) {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return NextResponse.json({ error: "You must be signed in to access this endpoint" }, { status: 401 })
    }

    try {
        const { recommendationId, liked } = await request.json()

        // Save feedback
        await sql`
      INSERT INTO feedback (user_id, recommendation_id, liked, created_at)
      VALUES (${session.user.id}, ${recommendationId}, ${liked}, NOW())
    `

        // Update the recommendation's liked status
        await sql`
      UPDATE recommendations
      SET liked = ${liked}
      WHERE id = ${recommendationId} AND user_id = ${session.user.id}
    `

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error saving feedback:", error)
        return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 })
    }
}
