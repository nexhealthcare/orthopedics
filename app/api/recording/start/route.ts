import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "Eleven Labs API key not configured" }, { status: 500 })
    }

    // Return session info for the client
    return NextResponse.json({
      success: true,
      sessionId: `session_${Date.now()}`,
      apiKey: apiKey, // Send to client for WebSocket connection
    })
  } catch (error) {
    console.error("[v0] Error starting recording session:", error)
    return NextResponse.json({ error: "Failed to start recording session" }, { status: 500 })
  }
}
