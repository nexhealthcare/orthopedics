import { NextResponse } from "next/server"

export async function POST() {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 })
    }

    const response = await fetch("https://api.elevenlabs.io/v1/single-use-token/realtime_scribe", {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Token generation failed:", response.status, errorText)
      throw new Error("Failed to generate token")
    }

    const data = await response.json()

    return NextResponse.json({ token: data.token })
  } catch (error) {
    console.error("Error generating token:", error)
    return NextResponse.json({ error: "Failed to generate token" }, { status: 500 })
  }
}
