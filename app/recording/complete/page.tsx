"use client"

import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, Home, FileText, Mic, Edit2, Save, Play, Pause } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useState, useEffect, useRef } from "react"

export default function RecordingCompletePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const eventId = searchParams.get("eventId")
  const initialTranscription = searchParams.get("transcription") || ""
  const audioSize = searchParams.get("audioSize") || "0"
  const recordingDuration = parseInt(searchParams.get("duration") || "0")

  const [isEditing, setIsEditing] = useState(false)
  const [editedTranscription, setEditedTranscription] = useState(initialTranscription)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(recordingDuration)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audioData = sessionStorage.getItem("recordingAudio")
    
    if (audioData) {
      setAudioUrl(audioData)

      const audio = new Audio(audioData)
      audioRef.current = audio

      audio.onloadedmetadata = () => {
        if (isFinite(audio.duration) && audio.duration > 0) {
          setDuration(Math.ceil(audio.duration))
        }
      }

      audio.ontimeupdate = () => {
        setCurrentTime(Math.floor(audio.currentTime))
      }

      audio.onended = () => {
        setIsPlaying(false)
        setCurrentTime(0)
      }

      audio.onplay = () => {
        setIsPlaying(true)
      }

      audio.onpause = () => {
        setIsPlaying(false)
      }

      audio.load()
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const togglePlayPause = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
  }

  const handleSaveToSurgery = async () => {
    if (!eventId) return

    setIsSaving(true)
    try {
      console.log("[v0] Saving recording to surgery...")
      
      if (!audioUrl) {
        throw new Error("No audio data available")
      }

      const response = await fetch(audioUrl)
      const blob = await response.blob()

      const formData = new FormData()
      formData.append("audio", blob, "recording.webm")
      formData.append("surgeryId", eventId)
      formData.append("transcription", editedTranscription)
      formData.append("duration", duration.toString())

      const saveResponse = await fetch("/api/recording/save", {
        method: "POST",
        body: formData,
      })

      if (!saveResponse.ok) {
        throw new Error("Failed to save recording")
      }

      const savedData = await saveResponse.json()
      
      const newRecording = {
        id: `rec_${Date.now()}`,
        timestamp: new Date().toISOString(),
        duration: duration,
        audioUrl: savedData.audioUrl,
        transcription: editedTranscription,
      }

      const existingRecordings = sessionStorage.getItem(`new_recordings_${eventId}`)
      const recordings = existingRecordings ? JSON.parse(existingRecordings) : []
      recordings.push(newRecording)
      sessionStorage.setItem(`new_recordings_${eventId}`, JSON.stringify(recordings))

      console.log("[v0] Recording saved successfully and added to event list")
    } catch (error) {
      console.error("[v0] Error saving recording:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleBackToProcedure = async () => {
    await handleSaveToSurgery()
    router.push(eventId ? `/event/${eventId}` : "/")
  }

  const handleToggleEdit = () => {
    setIsEditing(!isEditing)
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="px-4 py-8">
        <div className="max-w-md mx-auto space-y-6">
          <div className="flex justify-center py-8">
            <div className="relative">
              <CheckCircle2 className="h-24 w-24 text-green-500" />
            </div>
          </div>

          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold">Recording Complete</h1>
            <p className="text-muted-foreground">Your post-operative notes have been recorded successfully</p>
          </div>

          {/* Transcription Preview */}
          <Card>
            <CardContent className="p-4 space-y-3 py-0">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <FileText className="h-4 w-4" />
                <span>Transcription</span>
              </div>
              {isEditing ? (
                <textarea
                  value={editedTranscription}
                  onChange={(e) => setEditedTranscription(e.target.value)}
                  className="w-full min-h-[200px] text-sm text-muted-foreground leading-relaxed bg-muted/50 border border-border rounded-lg p-3 resize-y focus:outline-none focus:ring-2 focus:ring-ring"
                />
              ) : (
                <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {editedTranscription || "No transcription available"}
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
          {audioUrl && (
            <Card>
              <CardContent className="p-4 space-y-4 py-0">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Mic className="h-4 w-4" />
                  <span>Audio Recording</span>
                  <span className="text-xs text-muted-foreground font-normal ml-auto">{formatTime(duration)}</span>
                </div>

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
          )}

          <div className="space-y-3 pt-4">
            <Button size="lg" className="w-full" onClick={handleBackToProcedure} disabled={isSaving}>
              <Home className="h-5 w-5 mr-2" />
              {isSaving ? "Saving..." : eventId ? "Save & Return to Procedure" : "Save & Return to Home"}
            </Button>
            <Link href={eventId ? `/recording?eventId=${eventId}` : "/recording"} className="block">
              <Button variant="outline" size="lg" className="w-full bg-transparent">
                <Mic className="h-5 w-5 mr-2" />
                Record Another
              </Button>
            </Link>
          </div>

          <Card className="bg-muted/50">
            <CardContent className="p-4 py-0">
              <p className="text-xs text-muted-foreground">
                Audio size: {(parseInt(audioSize) / 1024).toFixed(2)} KB. This recording will be saved to the surgery
                record.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
