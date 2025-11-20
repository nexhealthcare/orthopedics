import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { put } from "@vercel/blob"

export const runtime = "nodejs"
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Starting recording save process...")
    
    const formData = await request.formData()
    const audioFile = formData.get("audio") as File
    const surgeryId = formData.get("surgeryId") as string
    const transcription = formData.get("transcription") as string
    const duration = formData.get("duration") as string

    console.log("[v0] Form data parsed - audioFile:", !!audioFile, "surgeryId:", surgeryId, "duration:", duration)

    if (!audioFile || !surgeryId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    console.log("[v0] Saving recording for surgery:", surgeryId)

    const fileName = `${surgeryId}_${Date.now()}.webm`
    let audioUrl: string
    let uploadMethod: string
    let actualDuration = duration || "0"

    try {
      console.log("[v0] Attempting to send file to n8n webhook...")
      const webhookFormData = new FormData()
      webhookFormData.append("audio", audioFile, fileName)
      webhookFormData.append("surgeryId", surgeryId)
      webhookFormData.append("transcription", transcription || "")
      webhookFormData.append("fileName", fileName)
      webhookFormData.append("duration", duration || "0")

      const webhookResponse = await fetch("https://workflow.cebawana.com/webhook/exo/post-call", {
        method: "POST",
        body: webhookFormData,
      })

      if (webhookResponse.ok) {
        const webhookResult = await webhookResponse.json()
        console.log("[v0] Webhook response:", webhookResult)
        
        if (Array.isArray(webhookResult) && webhookResult.length > 0) {
          const result = webhookResult[0]
          if (result.file_url) {
            audioUrl = result.file_url
            actualDuration = result.duration || duration || "0"
            uploadMethod = "n8n webhook → Supabase Storage"
            console.log("[v0] Audio uploaded via webhook to Supabase Storage, URL:", audioUrl, "Duration:", actualDuration)
          } else {
            throw new Error("Webhook did not return expected file_url format")
          }
        } else {
          throw new Error("Webhook response format invalid")
        }
      } else {
        throw new Error(`Webhook returned ${webhookResponse.status}`)
      }
    } catch (webhookError) {
      console.warn("[v0] Webhook upload failed, falling back to Vercel Blob:", webhookError)
      
      const blob = await put(fileName, audioFile, {
        access: "public",
        contentType: "audio/webm",
      })
      
      audioUrl = blob.url
      uploadMethod = "Vercel Blob (webhook unavailable)"
      console.log("[v0] Audio uploaded to Vercel Blob as fallback, URL:", audioUrl)
    }

    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(surgeryId)

    if (isValidUUID) {
      console.log("[v0] Valid UUID detected, updating database...")
      
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )

      const { data: surgery, error } = await supabase
        .from("surgeries")
        .update({
          audio_url: audioUrl,
          transcription: transcription || null,
          updated_at: new Date().toISOString(),
          duration: parseFloat(actualDuration) || 0,
        })
        .eq("id", surgeryId)
        .select()
        .single()

      if (error) {
        console.error("[v0] Database update error:", error)
        return NextResponse.json({
          success: true,
          audioUrl,
          uploadMethod,
          warning: "Audio saved but surgery record not updated",
        })
      }

      console.log("[v0] Recording saved successfully via", uploadMethod)

      return NextResponse.json({
        success: true,
        audioUrl,
        uploadMethod,
        surgery,
      })
    } else {
      console.log("[v0] Mock event ID detected, audio saved only")
      
      return NextResponse.json({
        success: true,
        audioUrl,
        uploadMethod,
        message: "Audio saved successfully (mock event)",
      })
    }
  } catch (error) {
    console.error("[v0] Error saving recording:", error)
    return NextResponse.json({ error: "Failed to save recording" }, { status: 500 })
  }
}
