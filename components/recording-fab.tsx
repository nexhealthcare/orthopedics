"use client"
import { Mic, X, Square, User } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { useRouter, usePathname } from 'next/navigation'
import { AppHeader } from "@/components/app-header"
import { useEffect, useState } from "react"
import type { Patient } from "@/lib/types"

interface RecordingFabProps {
  eventId: string
  eventTitle: string
  patient?: Patient
}

export function RecordingFab({ eventId, eventTitle, patient }: RecordingFabProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [transcription, setTranscription] = useState("")
  const [seconds, setSeconds] = useState(0)

  const isOnRecordingPage = pathname === "/recording"

  useEffect(() => {
    if (!isOnRecordingPage) return

    const sampleText = [
      "Total knee arthroplasty performed successfully.",
      "Patient tolerated procedure well.",
      "Anterior approach used with cemented implant.",
      "Good alignment achieved during placement.",
      "Estimated blood loss approximately 150ml.",
      "No intraoperative complications observed.",
      "Post-operative vitals stable and within normal limits.",
      "Patient transferred to recovery in good condition.",
    ]

    let wordIndex = 0
    const words = sampleText.join(" ").split(" ")

    const transcriptionInterval = setInterval(() => {
      if (wordIndex < words.length) {
        setTranscription((prev) => prev + (prev ? " " : "") + words[wordIndex])
        wordIndex++
      }
    }, 500)

    const timerInterval = setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)

    return () => {
      clearInterval(transcriptionInterval)
      clearInterval(timerInterval)
    }
  }, [isOnRecordingPage])

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleClick = () => {
    if (isOnRecordingPage) {
      router.push(`/recording/complete?eventId=${eventId}`)
    } else {
      router.push(`/recording?eventId=${eventId}`)
    }
  }

  if (isOnRecordingPage) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col">
        <AppHeader
          title={eventTitle}
          action={
            <Button variant="ghost" size="icon" onClick={handleClick}>
              <X className="h-5 w-5" />
            </Button>
          }
        />
        <div className="flex-1 overflow-y-auto p-4 py-8 pb-32">
          <div className="w-full max-w-2xl mx-auto space-y-6">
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
                <p className="text-4xl font-bold font-mono tabular-nums">{formatTime(seconds)}</p>
                <p className="text-sm text-muted-foreground mt-2">Recording post-op notes...</p>
              </div>
            </div>

            {patient && (
              <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">Patient Details</h3>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Name</p>
                    <p className="font-medium">
                      {patient.firstName} {patient.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">MRN</p>
                    <p className="font-medium">{patient.mrn}</p>
                  </div>
                  {patient.gender && (
                    <div>
                      <p className="text-muted-foreground text-xs">Gender</p>
                      <p className="font-medium">{patient.gender}</p>
                    </div>
                  )}
                  {patient.dob && (
                    <div>
                      <p className="text-muted-foreground text-xs">Date of Birth</p>
                      <p className="font-medium">
                        {new Date(patient.dob).toLocaleDateString("en-AU", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {transcription && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Live Transcription</h3>
                <div className="bg-muted/50 rounded-lg p-4 min-h-[120px] max-h-[400px] overflow-y-auto">
                  <p className="text-sm leading-relaxed">{transcription}</p>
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
            <Button onClick={handleClick} className="w-full" size="lg">
              <Square className="h-5 w-5 mr-2" />
              Stop Recording
            </Button>
            <Button onClick={handleClick} variant="outline" className="w-full bg-transparent">
              Cancel
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-[120px] left-1/2 -translate-x-1/2 z-50 flex items-center justify-center bg-destructive text-destructive-foreground rounded-full w-16 h-16 shadow-lg hover:bg-destructive/90 transition-all active:scale-95"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      aria-label={isOnRecordingPage ? "Stop recording" : "Start recording"}
    >
      {isOnRecordingPage ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
    </button>
  )
}
