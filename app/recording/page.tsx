"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from 'next/navigation'
import { Mic } from 'lucide-react'
import { AppHeader } from "@/components/app-header"
import { AudioRecorder } from "@/lib/audio-recorder"
import { ElevenLabsTranscriber } from "@/lib/eleven-labs"
import { Button } from "@/components/ui/button"
import { Square } from 'lucide-react'

export default function RecordingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const eventId = searchParams.get("eventId")
  const [recordingTime, setRecordingTime] = useState(0)
  const [transcription, setTranscription] = useState("")
  const [partialTranscript, setPartialTranscript] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const audioRecorderRef = useRef<AudioRecorder | null>(null)
  const transcriberRef = useRef<ElevenLabsTranscriber | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const commitTimerRef = useRef<NodeJS.Timeout | null>(null) // Added commit timer ref
  const startTimeRef = useRef<number | null>(null)

  useEffect(() => {
    startRecording()
    return () => {
      stopRecording()
    }
  }, [])

  const startRecording = async () => {
    try {
      setError(null)
      console.log("[v0] Starting recording...")

      // Initialize audio recorder
      audioRecorderRef.current = new AudioRecorder()

      const response = await fetch("/api/recording/token", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to get token")
      }

      const { token } = await response.json()

      // Initialize Eleven Labs transcriber with token
      transcriberRef.current = new ElevenLabsTranscriber()
      await transcriberRef.current.startStreaming(
        token,
        (text) => {
          // Committed transcript - append to full transcription
          setTranscription((prev) => (prev ? prev + " " + text : text))
          setPartialTranscript("") // Clear partial when committed
        },
        (text) => {
          // Partial transcript - show live preview
          setPartialTranscript(text)
        }
      )

      // Start audio recording with streaming to Eleven Labs
      await audioRecorderRef.current.start((audioData) => {
        // Send audio chunks to Eleven Labs for live transcription
        audioData.arrayBuffer().then((buffer) => {
          transcriberRef.current?.sendAudio(buffer)
        })
      })

      setIsRecording(true)

      startTimeRef.current = Date.now()
      timerRef.current = setInterval(() => {
        if (startTimeRef.current) {
          const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
          setRecordingTime(elapsed)
        }
      }, 1000)

      commitTimerRef.current = setInterval(() => {
        transcriberRef.current?.commit()
      }, 25000)
    } catch (err) {
      console.error("[v0] Error starting recording:", err)
      setError(err instanceof Error ? err.message : "Failed to start recording")
    }
  }

  const stopRecording = async () => {
    try {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (commitTimerRef.current) {
        clearInterval(commitTimerRef.current)
      }

      if (!audioRecorderRef.current) return

      console.log("[v0] Stopping recording...")

      const audioBlob = await audioRecorderRef.current.stop()
      transcriberRef.current?.stop()

      setIsRecording(false)

      const finalTranscription = transcription + (partialTranscript ? " " + partialTranscript : "")

      const finalDuration = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : recordingTime

      // Navigate to complete page with transcription and duration
      const params = new URLSearchParams({
        eventId: eventId || "",
        transcription: finalTranscription,
        audioSize: audioBlob.size.toString(),
        duration: finalDuration.toString(), // Add duration parameter
      })

      // Store audio blob in sessionStorage for the complete page
      const reader = new FileReader()
      reader.onloadend = () => {
        sessionStorage.setItem("recordingAudio", reader.result as string)
        router.push(`/recording/complete?${params.toString()}`)
      }
      reader.readAsDataURL(audioBlob)
    } catch (err) {
      console.error("[v0] Error stopping recording:", err)
      setError(err instanceof Error ? err.message : "Failed to stop recording")
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleCancel = () => {
    stopRecording()
    router.push(eventId ? `/event/${eventId}` : "/")
  }

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <AppHeader
        title="Recording"
        backButton={{
          href: eventId ? `/event/${eventId}` : "/",
          label: "Cancel recording",
        }}
      />

      <div className="flex-1 overflow-auto px-4 pt-6 pb-32">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-destructive/20 animate-pulse" />
              </div>
              <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-destructive">
                <Mic className="h-12 w-12 text-destructive-foreground" />
              </div>
            </div>

            <div>
              <p className="text-4xl font-bold font-mono tabular-nums">{formatTime(recordingTime)}</p>
              <p className="text-sm text-muted-foreground mt-2">Recording post-op notes...</p>
            </div>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {(transcription || partialTranscript) && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Live Transcription</h3>
              <div className="bg-muted/50 rounded-lg p-4 min-h-[120px] max-h-[400px] overflow-y-auto">
                <p className="text-sm leading-relaxed">
                  {transcription}
                  {partialTranscript && (
                    <span className="text-muted-foreground italic"> {partialTranscript}</span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <div className="w-full max-w-2xl mx-auto space-y-2">
          <Button onClick={stopRecording} className="w-full" size="lg" disabled={!isRecording}>
            <Square className="h-5 w-5 mr-2" />
            Stop Recording
          </Button>
          <Button onClick={handleCancel} variant="outline" className="w-full bg-transparent">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}
