"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Mic } from "lucide-react"
import { mockEvents, mockPatients } from "@/lib/mock-data"
import { RecordingFab } from "@/components/recording-fab"
import { AppHeader } from "@/components/app-header"

export default function RecordingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const eventId = searchParams.get("eventId")
  const [recordingTime, setRecordingTime] = useState(0)

  const event = eventId ? mockEvents.find((e) => e.id === eventId) : null
  const patient = event ? mockPatients.find((p) => p.id === event.patientId) : null

  useEffect(() => {
    const interval = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleCancel = () => {
    router.push(eventId ? `/event/${eventId}` : "/")
  }

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <AppHeader
        title={event?.title || "Recording"}
        backButton={{
          href: eventId ? `/event/${eventId}` : "/",
          label: "Cancel recording",
        }}
      />

      <div className="flex-1 overflow-auto px-4 pt-6 pb-4">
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
            {event && <p className="text-sm text-muted-foreground mt-2">Recording post-op notes</p>}
          </div>
        </div>
      </div>

      {event && <RecordingFab eventId={event.id} eventTitle={event.title} patient={patient} />}
    </div>
  )
}
