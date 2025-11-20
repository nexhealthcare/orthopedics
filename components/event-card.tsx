"use client"

import type { Event, Patient } from "@/lib/types"
import { getTimeRange, getRelativeDate } from "@/lib/date-utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Calendar } from 'lucide-react'
import { cn } from "@/lib/utils"
import Link from "next/link"

interface EventCardProps {
  event: Event
  patients: Patient[]
  showDate?: boolean
}

const procedureColors = {
  "Hip Surgery": "bg-chart-1/10 text-chart-1 border-chart-1/20",
  "Knee Surgery": "bg-chart-2/10 text-chart-2 border-chart-2/20",
  "Shoulder Arthroscopy": "bg-chart-3/10 text-chart-3 border-chart-3/20",
  "Spinal Fusion": "bg-chart-4/10 text-chart-4 border-chart-4/20",
  General: "bg-chart-5/10 text-chart-5 border-chart-5/20",
}

export function EventCard({ event, patients, showDate = true }: EventCardProps) {
  const patient = patients.find((p) => p.id === event.patientId)
  const timeRange = getTimeRange(event.startTime, event.endTime)
  const relativeDate = getRelativeDate(new Date(event.startTime))
  
  const procedureDate = new Date(event.startTime)
  const formattedDate = procedureDate.toLocaleDateString("en-US", { 
    month: "long", 
    day: "numeric", 
    year: "numeric" 
  })
  const formattedTime = procedureDate.toLocaleTimeString("en-US", { 
    hour: "2-digit", 
    minute: "2-digit" 
  })

  return (
    <Link href={`/event/${event.id}`}>
      <Card className="hover:bg-accent/50 transition-colors cursor-pointer my-3 mb-3 mt-0">
        <CardContent className="p-4 space-y-2 py-0">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={cn("font-medium mb-2", procedureColors[event.type])}>
                  {event.type}
                </Badge>
                {event.title && (
                  <Badge variant="outline" className="font-medium mb-2 bg-muted/50 text-foreground border-border">
                    {event.title}
                  </Badge>
                )}
              </div>
              <div className="flex gap-2 flex-wrap justify-between items-start">
                <h3 className="font-semibold text-lg leading-tight text-balance">
                  {patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown Patient'}
                </h3>
                <div className="flex flex-col items-end gap-0.5">
                  <span className="text-sm text-muted-foreground font-medium">{timeRange}</span>
                  {showDate && <span className="text-muted-foreground font-medium text-sm">{relativeDate}</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{event.location}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{formattedDate} at {formattedTime}</span>
          </div>

          {patient?.mrn && (
            <div className="pt-2 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Patient ID: <span className="font-medium text-foreground">{patient.mrn}</span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
