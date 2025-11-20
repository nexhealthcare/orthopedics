"use client"

import { useState, useEffect } from "react"
import { AppHeader } from "@/components/app-header"
import { EventCard } from "@/components/event-card"
import { SegmentedControl } from "@/components/segmented-control"
import { MonthCalendar } from "@/components/month-calendar"
import { SessionFilters } from "@/components/session-filters"
import { fetchEvents, fetchPatients } from "@/lib/database-service"
import type { Event, Patient } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Calendar, InfoIcon, X } from 'lucide-react'
import { isSameDay, isThisWeek, isThisMonth } from "@/lib/date-utils"

type SegmentValue = "upcoming" | "completed"

export default function SessionsPage() {
  const [segment, setSegment] = useState<SegmentValue>("upcoming")
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<"date" | "alphabetical">("date")
  const [timeFilter, setTimeFilter] = useState<"all" | "week" | "month">("all")
  const [events, setEvents] = useState<Event[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [eventsData, patientsData] = await Promise.all([
          fetchEvents(),
          fetchPatients()
        ])
        setEvents(eventsData)
        setPatients(patientsData)
      } catch (error) {
        console.error("[v0] Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const eventDates = events.map((event) => new Date(event.startTime))

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let filteredEvents = events

  if (segment === "upcoming") {
    filteredEvents = filteredEvents.filter(
      (event) => event.status !== "Completed" && new Date(event.startTime) >= today,
    )
  } else {
    filteredEvents = filteredEvents.filter((event) => event.status === "Completed")
  }

  if (selectedCategory) {
    filteredEvents = filteredEvents.filter((event) => event.type === selectedCategory)
  }

  if (timeFilter === "week") {
    filteredEvents = filteredEvents.filter((event) => isThisWeek(new Date(event.startTime)))
  } else if (timeFilter === "month") {
    filteredEvents = filteredEvents.filter((event) => isThisMonth(new Date(event.startTime)))
  }

  if (selectedDate) {
    filteredEvents = filteredEvents.filter((event) => isSameDay(new Date(event.startTime), selectedDate))
  }

  if (sortBy === "date") {
    if (segment === "upcoming") {
      filteredEvents.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    } else {
      filteredEvents.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    }
  } else {
    filteredEvents.sort((a, b) => a.title.localeCompare(b.title))
  }

  const handleDateSelect = (date: Date) => {
    if (selectedDate && isSameDay(date, selectedDate)) {
      setSelectedDate(null)
    } else {
      setSelectedDate(date)
    }
  }

  const clearDateFilter = () => {
    setSelectedDate(null)
  }

  const selectedDateStr = selectedDate
    ? selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : ""

  if (loading) {
    return (
      <div>
        <AppHeader title="Sessions" />
        <main className="px-4 py-6">
          <p className="text-center text-muted-foreground">Loading sessions...</p>
        </main>
      </div>
    )
  }

  return (
    <div>
      <AppHeader
        title="Sessions"
        action={
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowCalendar(!showCalendar)}
            className={showCalendar ? "bg-accent" : ""}
            aria-label="Toggle calendar"
            aria-pressed={showCalendar}
          >
            <Calendar className="h-5 w-5" />
          </Button>
        }
      />

      <main className="px-4 py-6 space-y-4">
        <div className="flex justify-center">
          <SegmentedControl
            options={[
              { label: "Upcoming", value: "upcoming" },
              { label: "Completed", value: "completed" },
            ]}
            value={segment}
            onChange={(value) => setSegment(value as SegmentValue)}
          />
        </div>

        <SessionFilters
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
        />

        {showCalendar && (
          <div className="animate-in slide-in-from-top-4 duration-300">
            <MonthCalendar selectedDate={selectedDate} onSelectDate={handleDateSelect} eventDates={eventDates} />
          </div>
        )}

        {selectedDate && (
          <div className="flex justify-center">
            <Badge variant="secondary" className="gap-2 px-3 py-1.5 text-sm">
              Filtered by {selectedDateStr}
              <button
                onClick={clearDateFilter}
                className="hover:bg-background/80 rounded-full p-0.5 transition-colors"
                aria-label="Clear date filter"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              {selectedDate ? `No ${segment} sessions found for ${selectedDateStr}.` : `No ${segment} sessions found.`}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} patients={patients} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
