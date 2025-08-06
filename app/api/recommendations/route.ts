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
        const { moodType, energyLevel, valenceLevel, context } = await request.json()

        // Save the mood assessment
        await sql`
      INSERT INTO user_moods (user_id, mood_type, energy_level, valence_level, context, created_at)
      VALUES (${session.user.id}, ${moodType}, ${energyLevel}, ${valenceLevel}, ${context}, NOW())
    `

        // Define mood-genre mappings for better recommendations
        const moodGenreMap: Record<string, string[]> = {
            happy: ["Pop", "Dance", "Disco", "House"],
            sad: ["Blues", "Folk", "Soul", "R&B"],
            energetic: ["Rock", "Hip Hop", "Metal", "Techno"],
            relaxed: ["Ambient", "Classical", "Jazz", "Lo-fi"],
            focused: ["Classical", "Ambient", "Electronic", "Lo-fi"],
            romantic: ["R&B", "Soul", "Jazz", "Pop"],
            party: ["Dance", "Hip Hop", "House", "Pop"],
        }

        // For our sample data, we'll just fetch recommendations based on the user ID
        // In a real app, you'd have more sophisticated matching logic
        const recommendations = await sql`
      SELECT * FROM recommendations
      WHERE user_id = ${session.user.id}
      ORDER BY RANDOM()
      LIMIT 10
    `

        return NextResponse.json({ recommendations })
    } catch (error) {
        console.error("Error processing recommendation request:", error)
        return NextResponse.json({ error: "Failed to process recommendation request" }, { status: 500 })
    }
}
