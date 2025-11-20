import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "Eleven Labs API key not configured" }, { status: 500 })
    }

    const formData = await request.formData()
    const audioFile = formData.get("audio") as File

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    console.log("[v0] Transcribing audio file:", audioFile.name, "size:", audioFile.size)

    // Convert File to Buffer for Eleven Labs API
    const arrayBuffer = await audioFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Create form data for Eleven Labs
    const elevenLabsFormData = new FormData()
    elevenLabsFormData.append("audio", new Blob([buffer], { type: audioFile.type }), audioFile.name)

    // Call Eleven Labs Speech to Text API
    const response = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
      },
      body: elevenLabsFormData,
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Eleven Labs API error:", response.status, errorText)
      return NextResponse.json(
        { error: `Transcription failed: ${response.statusText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log("[v0] Transcription completed successfully")

    return NextResponse.json({
      transcription: data.text || "",
      success: true,
    })
  } catch (error) {
    console.error("[v0] Error transcribing audio:", error)
    return NextResponse.json({ error: "Failed to transcribe audio" }, { status: 500 })
  }
}
