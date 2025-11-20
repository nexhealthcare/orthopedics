"use client"

import { AppHeader } from "@/components/app-header"
import { fetchEventById } from "@/lib/database-service"
import type { Event, AudioRecording } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Mic } from 'lucide-react'
import { notFound } from 'next/navigation'
import { useEffect, useState } from "react"

export default function AllRecordingsPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [audioRecordings, setAudioRecordings] = useState<AudioRecording[]>([])

  useEffect(() => {
    async function loadEvent() {
      try {
        const eventData = await fetchEventById(params.id)
        setEvent(eventData)
        setAudioRecordings(eventData?.audioRecordings || [])
      } catch (error) {
        console.error("[v0] Error loading event:", error)
      } finally {
        setLoading(false)
      }
    }
    loadEvent()
  }, [params.id])

  useEffect(() => {
    const newRecordingsJson = sessionStorage.getItem(`new_recordings_${params.id}`)
    if (newRecordingsJson) {
      const newRecordings = JSON.parse(newRecordingsJson)
      setAudioRecordings((prev) => [...prev, ...newRecordings])
    }
  }, [params.id])

  if (loading) {
    return (
      <div>
        <AppHeader title="Loading..." backButton={{ href: `/event/${params.id}`, label: "Back" }} />
        <main className="px-4 py-6">
          <p className="text-center text-muted-foreground">Loading recordings...</p>
        </main>
      </div>
    )
  }

  if (!event) {
    notFound()
  }

  return (
    <div>
      <AppHeader title="All Audio Recordings" backButton={{ href: `/event/${params.id}`, label: "Back" }} />
      <main className="px-4 py-6">
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-lg">{event.title}</h3>
              <span className="text-sm text-muted-foreground">
                {audioRecordings.length} {audioRecordings.length === 1 ? "recording" : "recordings"}
              </span>
            </div>

            {audioRecordings.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No audio recordings yet</p>
            ) : (
              <div className="space-y-2">
                {audioRecordings.map((recording) => {
                  const recordingDate = new Date(recording.timestamp)
                  const timeStr = recordingDate.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })
                  const dateStr = recordingDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                  const durationMin = Math.floor(recording.duration / 60)
                  const durationSec = recording.duration % 60

                  return (
                    <div
                      key={recording.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Mic className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            Post-op Recording ({durationMin}:{durationSec.toString().padStart(2, "0")})
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {dateStr} at {timeStr}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
