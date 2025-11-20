"use client"

import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, Home, FileText, Mic, Edit2, Save, Play, Pause } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { mockEvents, mockPatients } from "@/lib/mock-data"
import { useState } from "react"
import { cn } from "@/lib/utils"

const procedureColors = {
  "Hip Surgery": "bg-chart-1/10 text-chart-1 border-chart-1/20",
  "Knee Surgery": "bg-chart-2/10 text-chart-2 border-chart-2/20",
  "Shoulder Arthroscopy": "bg-chart-3/10 text-chart-3 border-chart-3/20",
  "Spinal Fusion": "bg-chart-4/10 text-chart-4 border-chart-4/20",
  General: "bg-chart-5/10 text-chart-5 border-chart-5/20",
}

export default function RecordingCompletePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const eventId = searchParams.get("eventId")

  const event = eventId ? mockEvents.find((e) => e.id === eventId) : null
  const patient = event ? mockPatients.find((p) => p.id === event.patientId) : null

  const transcriptionText = patient
    ? `Patient: ${patient.firstName} ${patient.lastName} (MRN: ${patient.mrn})\n\nTotal knee arthroplasty performed successfully. Patient tolerated procedure well. Anterior approach used. Cemented implant placed with good alignment. Estimated blood loss 150ml. No intraoperative complications noted.\n\nPost-operative plan: Weight bearing as tolerated. Physical therapy to begin day 1. Pain management protocol initiated. Follow-up in 2 weeks for wound check and suture removal.`
    : "Total knee arthroplasty performed successfully. Patient tolerated procedure well. Anterior approach used. Cemented implant placed with good alignment. Estimated blood loss 150ml. No intraoperative complications noted.\n\nPost-operative plan: Weight bearing as tolerated. Physical therapy to begin day 1. Pain management protocol initiated. Follow-up in 2 weeks for wound check and suture removal."

  const [isEditing, setIsEditing] = useState(false)
  const [editedTranscription, setEditedTranscription] = useState(transcriptionText)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const duration = 127 // 2 minutes 7 seconds

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying)
    // Simulate playback progress
    if (!isPlaying) {
      const interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false)
            clearInterval(interval)
            return duration
          }
          return prev + 1
        })
      }, 1000)
    }
  }

  const handleBackToProcedure = () => {
    if (eventId) {
      const newRecording = {
        id: `rec_${Date.now()}`,
        timestamp: new Date().toISOString(),
        duration: 127, // 2 minutes 7 seconds sample duration
        transcription: editedTranscription,
      }

      // Store the new recording in sessionStorage
      const existingRecordings = sessionStorage.getItem(`new_recordings_${eventId}`)
      const recordings = existingRecordings ? JSON.parse(existingRecordings) : []
      recordings.push(newRecording)
      sessionStorage.setItem(`new_recordings_${eventId}`, JSON.stringify(recordings))
    }
  }

  const handleToggleEdit = () => {
    if (isEditing) {
      // Save changes
      setIsEditing(false)
    } else {
      // Enter edit mode
      setIsEditing(true)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="px-4 py-8">
        <div className="max-w-md mx-auto space-y-6">
          {/* Success Icon */}
          <div className="flex justify-center py-8">
            <div className="relative">
              <CheckCircle2 className="h-24 w-24 text-green-500" />
            </div>
          </div>

          {/* Success Message */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold">Recording Complete</h1>
            <p className="text-muted-foreground">Your post-operative notes have been recorded successfully</p>
          </div>

          {event && (
            <Card className="bg-muted/50 p-0">
              <CardContent className="p-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium">Saved to:</p>
                  <h2 className="font-semibold">{event.title}</h2>
                  <Badge variant="outline" className={cn("text-xs mt-1 font-medium", procedureColors[event.type])}>
                    {event.type}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Transcription Preview */}
          <Card>
            <CardContent className="p-4 space-y-3 py-0">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <FileText className="h-4 w-4" />
                <span>Transcription Preview</span>
              </div>
              {isEditing ? (
                <textarea
                  value={editedTranscription}
                  onChange={(e) => setEditedTranscription(e.target.value)}
                  className="w-full min-h-[200px] text-sm text-muted-foreground leading-relaxed bg-muted/50 border border-border rounded-lg p-3 resize-y focus:outline-none focus:ring-2 focus:ring-ring"
                />
              ) : (
                <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {editedTranscription}
                </div>
              )}
              <div className="flex justify-end pt-2">
                <Button variant="ghost" size="sm" onClick={handleToggleEdit}>
                  {isEditing ? (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </>
                  ) : (
                    <>
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Audio Player Card */}
          <Card>
            <CardContent className="p-4 space-y-4 py-0">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Mic className="h-4 w-4" />
                <span>Audio Recording</span>
                <span className="text-xs text-muted-foreground font-normal ml-auto">{formatTime(duration)}</span>
              </div>

              {/* Waveform Visualization */}
              <div className="flex items-center gap-1 h-16 py-2">
                {Array.from({ length: 50 }).map((_, i) => {
                  const height = Math.random() * 60 + 20
                  const isPast = (currentTime / duration) * 50 > i
                  return (
                    <div
                      key={i}
                      className="flex-1 rounded-full transition-colors duration-200"
                      style={{
                        height: `${height}%`,
                        backgroundColor: isPast ? "hsl(var(--primary))" : "hsl(var(--muted-foreground) / 0.3)",
                      }}
                    />
                  )
                })}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  variant="outline"
                  className="h-10 w-10 rounded-full bg-transparent"
                  onClick={togglePlayPause}
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                </Button>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3 pt-4">
            <Link href={eventId ? `/event/${eventId}` : "/"} className="block" onClick={handleBackToProcedure}>
              <Button size="lg" className="w-full">
                <Home className="h-5 w-5 mr-2" />
                {eventId ? "Back to Procedure" : "Return to Home"}
              </Button>
            </Link>
            <Link href={eventId ? `/recording?eventId=${eventId}` : "/recording"} className="block">
              <Button variant="outline" size="lg" className="w-full bg-transparent">
                <Mic className="h-5 w-5 mr-2" />
                Record Another
              </Button>
            </Link>
          </div>

          {/* Info Note */}
          <Card className="bg-muted/50">
            <CardContent className="p-4 py-0">
              <p className="text-xs text-muted-foreground">
                This transcription has been saved to the patient's record and is available in the patient details view.
                You can edit or add additional notes at any time.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
