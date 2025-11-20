"use client"

import { AppHeader } from "@/components/app-header"
import { fetchEventById, fetchPatientById, saveSOAPSummary } from "@/lib/database-service"
import { getTimeRange, formatLongDate } from "@/lib/date-utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, User, Calendar, Mic, Edit2, Copy, Check, Play, Pause, Loader2 } from 'lucide-react'
import { notFound } from 'next/navigation'
import Link from "next/link"
import { cn } from "@/lib/utils"
import { RecordingFab } from "@/components/recording-fab"
import { useEffect, useState, useRef } from "react"
import type { AudioRecording, Event, Patient } from "@/lib/types"

const procedureColors = {
  "Hip Surgery": "bg-chart-1/10 text-chart-1 border-chart-1/20",
  "Knee Surgery": "bg-chart-2/10 text-chart-2 border-chart-2/20",
  "Shoulder Arthroscopy": "bg-chart-3/10 text-chart-3 border-chart-3/20",
  "Spinal Fusion": "bg-chart-4/10 text-chart-4 border-chart-4/20",
  General: "bg-chart-5/10 text-chart-5 border-chart-5/20",
}

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<Event | null>(null)
  const [patient, setPatient] = useState<Patient | null>(null)
  const [loading, setLoading] = useState(true)
  const [audioRecordings, setAudioRecordings] = useState<AudioRecording[]>([])
  const [isEditingSummary, setIsEditingSummary] = useState(false)
  const [summaryText, setSummaryText] = useState("")
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const [isCopied, setIsCopied] = useState(false)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({})

  useEffect(() => {
    async function loadData() {
      try {
        const eventData = await fetchEventById(params.id)
        if (!eventData) {
          setLoading(false)
          return
        }
        setEvent(eventData)
        setAudioRecordings(eventData.audioRecordings || [])
        if (eventData.soapSummary) {
          setSummaryText(eventData.soapSummary)
          console.log('[v0] Loaded existing SOAP summary from database')
        }

        if (eventData.patientId) {
          const patientData = await fetchPatientById(eventData.patientId)
          setPatient(patientData)
        }
      } catch (error) {
        console.error("[v0] Error loading event:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [params.id])

  useEffect(() => {
    const newRecordingsJson = sessionStorage.getItem(`new_recordings_${params.id}`)
    if (newRecordingsJson) {
      const newRecordings = JSON.parse(newRecordingsJson)
      setAudioRecordings((prev) => [...prev, ...newRecordings])
      sessionStorage.removeItem(`new_recordings_${params.id}`)
    }
  }, [params.id])

  const handlePlayPause = (recordingId: string, audioUrl: string) => {
    const audio = audioRefs.current[recordingId]
    
    if (!audio) {
      // Create new audio element
      const newAudio = new Audio(audioUrl)
      audioRefs.current[recordingId] = newAudio
      
      newAudio.onended = () => {
        setPlayingId(null)
      }
      
      newAudio.play()
      setPlayingId(recordingId)
    } else {
      // Toggle existing audio
      if (playingId === recordingId) {
        audio.pause()
        setPlayingId(null)
      } else {
        // Stop other audios
        Object.entries(audioRefs.current).forEach(([id, audioEl]) => {
          if (id !== recordingId) {
            audioEl.pause()
          }
        })
        audio.play()
        setPlayingId(recordingId)
      }
    }
  }

  useEffect(() => {
    // Cleanup audio elements on unmount
    return () => {
      Object.values(audioRefs.current).forEach(audio => {
        audio.pause()
        audio.src = ''
      })
      audioRefs.current = {}
    }
  }, [])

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

  const generateAISummary = async () => {
    if (!event || !audioRecordings.length) return

    console.log('[v0] Generating AI SOAP summary for surgery:', event.id)
    
    // Get all transcriptions from recordings
    const transcriptions = audioRecordings
      .map(recording => recording.transcription)
      .filter(Boolean)
      .join('\n\n')

    console.log('[v0] Combined transcriptions length:', transcriptions.length)

    if (!transcriptions) {
      setSummaryError('No transcription available to generate summary')
      return
    }

    setIsGeneratingSummary(true)
    setSummaryError(null)

    try {
      console.log('[v0] Requesting AI SOAP summary generation...')
      const response = await fetch('/api/generate-soap-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          transcription: transcriptions,
          surgeryId: event.id // Pass surgery ID to save to database
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to generate summary')
      }

      const { summary } = await response.json()
      setSummaryText(summary)
      console.log('[v0] AI SOAP summary generated and saved successfully')
      // Save the summary to the database
      await saveSOAPSummary(event.id, summary)
    } catch (error: any) {
      console.error('[v0] Error generating AI summary:', error)
      setSummaryError(error.message || 'Failed to generate AI summary')
    } finally {
      setIsGeneratingSummary(false)
    }
  }

  const totalDuration = audioRecordings.reduce((sum, recording) => {
    return sum + (recording.duration || 0)
  }, 0)
  const totalMin = Math.floor(totalDuration / 60)
  const totalSec = totalDuration % 60

  if (loading) {
    return (
      <div>
        <AppHeader title="Loading..." backButton={{ href: "/", label: "Back to Today" }} />
        <main className="px-4 py-6">
          <p className="text-center text-muted-foreground">Loading event details...</p>
        </main>
      </div>
    )
  }

  if (!event) {
    notFound()
  }

  const timeRange = getTimeRange(event.startTime, event.endTime)
  const eventDate = new Date(event.startTime)
  const dateStr = formatLongDate(eventDate)

  return (
    <div>
      <AppHeader title={event.title} backButton={{ href: "/", label: "Back to Today" }} />
      <main className="px-4 py-6 space-y-3">
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("font-medium text-base px-3 py-1", procedureColors[event.type] || procedureColors.General)}>
              {event.type}
            </Badge>
            <Badge variant={event.status === "Completed" ? "default" : "secondary"} className="text-base px-4 py-1.5">
              {event.status}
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
                  <p className="text-xs font-semibold text-primary uppercase tracking-wide">AI-Generated SOAP Note</p>
                </div>

                {summaryText ? (
                  <>
                    {isEditingSummary ? (
                      <Textarea
                        value={summaryText}
                        onChange={(e) => setSummaryText(e.target.value)}
                        className="min-h-[120px] text-sm leading-relaxed resize-none"
                      />
                    ) : (
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{summaryText}</p>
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
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={generateAISummary}
                        className="text-xs"
                        disabled={isGeneratingSummary}
                      >
                        <Loader2 className={cn("h-3 w-3 mr-1", isGeneratingSummary && "animate-spin")} />
                        Regenerate
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    {isGeneratingSummary ? (
                      <div className="flex items-center justify-center py-8 gap-2">
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Generating SOAP summary...</p>
                      </div>
                    ) : summaryError ? (
                      <>
                        <p className="text-sm text-red-600">{summaryError}</p>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={generateAISummary}
                          className="w-full"
                        >
                          Retry Generation
                        </Button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-muted-foreground">Generate an AI-powered SOAP note from your post-operative recordings.</p>
                        <Button 
                          variant="default" 
                          size="sm" 
                          onClick={generateAISummary}
                          className="w-full"
                          disabled={!audioRecordings.some(r => r.transcription)}
                        >
                          <Loader2 className="h-3 w-3 mr-1" />
                          Generate SOAP Summary
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {!audioRecordings || audioRecordings.length === 0 ? (
              <p className="text-sm text-muted-foreground">Start recording to summarise</p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-2 border-b">
                  <span className="text-sm font-medium text-muted-foreground">Total Duration</span>
                  <span className="text-sm font-bold text-foreground">
                    {totalMin}:{totalSec.toString().padStart(2, "0")}
                  </span>
                </div>
                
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
                  const duration = recording.duration || 0
                  const durationMin = Math.floor(duration / 60)
                  const durationSec = duration % 60
                  const isPlaying = playingId === recording.id

                  return (
                    <div
                      key={recording.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {recording.audioUrl && (
                          <button
                            onClick={() => handlePlayPause(recording.id, recording.audioUrl!)}
                            className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 hover:bg-primary/20 transition-colors"
                            aria-label={isPlaying ? "Pause" : "Play"}
                          >
                            {isPlaying ? (
                              <Pause className="h-5 w-5 text-primary" />
                            ) : (
                              <Play className="h-5 w-5 text-primary ml-0.5" />
                            )}
                          </button>
                        )}
                        {!recording.audioUrl && (
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Mic className="h-5 w-5 text-primary" />
                          </div>
                        )}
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
