"use client"

import { AppHeader } from "@/components/app-header"
import { mockEvents, mockPatients } from "@/lib/mock-data"
import { getTimeRange, formatLongDate } from "@/lib/date-utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, User, Calendar, Mic, Edit2, Copy, Check } from "lucide-react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { RecordingFab } from "@/components/recording-fab"
import { useEffect, useState } from "react"
import type { AudioRecording } from "@/lib/types"

const procedureColors = {
  "Hip Surgery": "bg-chart-1/10 text-chart-1 border-chart-1/20",
  "Knee Surgery": "bg-chart-2/10 text-chart-2 border-chart-2/20",
  "Shoulder Arthroscopy": "bg-chart-3/10 text-chart-3 border-chart-3/20",
  "Spinal Fusion": "bg-chart-4/10 text-chart-4 border-chart-4/20",
  General: "bg-chart-5/10 text-chart-5 border-chart-5/20",
}

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const event = mockEvents.find((e) => e.id === params.id)

  if (!event) {
    notFound()
  }

  const [audioRecordings, setAudioRecordings] = useState<AudioRecording[]>(event.audioRecordings || [])
  const [isEditingSummary, setIsEditingSummary] = useState(false)
  const [summaryText, setSummaryText] = useState(
    "Procedure completed successfully with no complications. Patient tolerated the procedure well under general anesthesia. Post-operative vital signs stable. Pain management protocol initiated. Patient advised on wound care and activity restrictions. Follow-up scheduled for wound assessment and progress evaluation. Expected recovery timeline discussed with patient and family.",
  )
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    const newRecordingsJson = sessionStorage.getItem(`new_recordings_${params.id}`)
    if (newRecordingsJson) {
      const newRecordings = JSON.parse(newRecordingsJson)
      setAudioRecordings((prev) => [...prev, ...newRecordings])
      sessionStorage.removeItem(`new_recordings_${params.id}`)
    }
  }, [params.id])

  const handleEditToggle = () => {
    setIsEditingSummary(!isEditingSummary)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const patient = mockPatients.find((p) => p.id === event.patientId)
  const timeRange = getTimeRange(event.startTime, event.endTime)
  const eventDate = new Date(event.startTime)
  const dateStr = formatLongDate(eventDate)

  return (
    <div>
      <AppHeader title={event.title} backButton={{ href: "/", label: "Back to Today" }} />
      <main className="px-4 py-6 space-y-3">
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("font-medium text-base px-3 py-1", procedureColors[event.type])}>
              {event.type}
            </Badge>
            
          </div>
        </div>

        <Card>
          <CardContent className="p-4 space-y-4 py-0">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-medium text-foreground">{dateStr}</p>
                <p className="text-sm text-muted-foreground">{timeRange}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-medium text-foreground">{event.location}</p>
              </div>
            </div>

            {patient && (
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1">
                  <p className="font-medium text-foreground mb-1">
                    {patient.firstName} {patient.lastName}
                  </p>
                  <div className="space-y-0.5 text-sm text-muted-foreground">
                    {patient.gender && <p>Gender: {patient.gender}</p>}
                    {patient.dob && <p>Date of Birth: {formatLongDate(new Date(patient.dob))}</p>}
                    {patient.mrn && <p>MRN: {patient.mrn}</p>}
                  </div>
                  <div className="mt-3">
                    <Link href={`/patients/${patient.id}`}>
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        View Patient Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {event.clinicalNotes && event.clinicalNotes.length > 0 && (
          <Card>
            <CardContent className="p-4 space-y-3 py-0">
              <h3 className="font-semibold text-lg">Clinical Notes</h3>
              <ul className="space-y-2">
                {event.clinicalNotes.map((note, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-primary mt-1 flex-shrink-0">•</span>
                    <span className="text-foreground leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-4 py-0 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Post-OP Summary</h3>
              {audioRecordings && audioRecordings.length > 5 && (
                <Link href={`/event/${params.id}/recordings`} className="text-sm text-primary hover:underline">
                  View all
                </Link>
              )}
            </div>

            {audioRecordings && audioRecordings.length > 0 && (
              <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-bold text-primary">AI</span>
                  </div>
                  <p className="text-xs font-semibold text-primary uppercase tracking-wide">AI-Generated Summary</p>
                </div>

                {isEditingSummary ? (
                  <Textarea
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    className="min-h-[120px] text-sm leading-relaxed resize-none"
                  />
                ) : (
                  <p className="text-sm text-foreground leading-relaxed">{summaryText}</p>
                )}

                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={handleCopy} className="text-xs">
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3 mr-1" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleEditToggle} className="text-xs">
                    <Edit2 className="h-3 w-3 mr-1" />
                    {isEditingSummary ? "Save" : "Edit"}
                  </Button>
                </div>
              </div>
            )}

            {!audioRecordings || audioRecordings.length === 0 ? (
              <p className="text-sm text-muted-foreground">Start recording to summarise</p>
            ) : (
              <div className="space-y-2">
                {audioRecordings.slice(0, 5).map((recording) => {
                  const recordingDate = new Date(recording.timestamp)
                  const timeStr = recordingDate.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: false,
                  })
                  const dateStr = recordingDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                  const formattedTimestamp = `${timeStr} at ${dateStr}`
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
                          <p className="text-sm font-medium">Post-op Recording</p>
                          <p className="text-xs text-muted-foreground">{formattedTimestamp}</p>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground font-medium">
                        {durationMin}:{durationSec.toString().padStart(2, "0")}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {event.notes && (
          <Card>
            <CardContent className="p-4 space-y-2">
              <h3 className="font-semibold text-lg">Procedure Notes</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{event.notes}</p>
            </CardContent>
          </Card>
        )}
      </main>

      <RecordingFab eventId={event.id} eventTitle={event.title} />
    </div>
  )
}
