"use client"

import { useState } from "react"
import { AppHeader } from "@/components/app-header"
import { EventCard } from "@/components/event-card"
import { SegmentedControl } from "@/components/segmented-control"
import { MonthCalendar } from "@/components/month-calendar"
import { SessionFilters } from "@/components/session-filters"
import { mockEvents, mockPatients } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Calendar, InfoIcon, X } from 'lucide-react'
import { isSameDay, isThisWeek, isThisMonth } from "@/lib/date-utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type SegmentValue = "upcoming" | "completed"

export default function SessionsPage() {
  const [segment, setSegment] = useState<SegmentValue>("upcoming")
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<"date" | "alphabetical">("date")
  const [timeFilter, setTimeFilter] = useState<"all" | "today" | "week" | "month">("today")

  // Filter events based on segment first to determine calendar dots
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let segmentEvents = mockEvents

  // Filter by segment
  if (segment === "upcoming") {
    segmentEvents = segmentEvents.filter(
      (event) => event.status !== "Completed" && new Date(event.startTime) >= today,
    )
  } else {
    segmentEvents = segmentEvents.filter((event) => event.status === "Completed")
  }

  // Get event dates for calendar dots based on current segment
  const eventDates = segmentEvents.map((event) => new Date(event.startTime))

  // Continue filtering for the list view
  let filteredEvents = segmentEvents

  if (selectedCategory) {
    filteredEvents = filteredEvents.filter((event) => event.type === selectedCategory)
  }

  if (timeFilter === "today") {
    filteredEvents = filteredEvents.filter((event) => isSameDay(new Date(event.startTime), today))
  } else if (timeFilter === "week") {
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
    // Alphabetical sort by title
    filteredEvents.sort((a, b) => a.title.localeCompare(b.title))
  }

  const handleDateSelect = (date: Date) => {
    if (selectedDate && isSameDay(date, selectedDate)) {
      setSelectedDate(null)
    } else {
      setSelectedDate(date)
      setShowCalendar(false) // Close modal on selection
      setTimeFilter("all") // Clear time filter when date is selected
    }
  }

  const clearDateFilter = () => {
    setSelectedDate(null)
    // Optionally set default time filter here if needed, but "all" is fine or user can select another
  }

  const selectedDateStr = selectedDate
    ? selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : ""

  const handleSegmentChange = (value: SegmentValue) => {
    setSegment(value)
    if (value === "completed") {
      setTimeFilter("all")
      setSelectedDate(null)
    } else {
      setTimeFilter("today")
    }
  }

  return (
    <div>
      <AppHeader
        title="Sessions"
        action={
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowCalendar(true)}
            className={showCalendar ? "bg-accent" : ""}
            aria-label="Open calendar"
          >
            <Calendar className="h-5 w-5" />
          </Button>
        }
      />

      <main className="px-4 py-6 space-y-4">
        {/* Segmented Control */}
        <div className="flex justify-center">
          <SegmentedControl
            options={[
              { label: "Upcoming", value: "upcoming" },
              { label: "Past Sessions", value: "completed" },
            ]}
            value={segment}
            onChange={handleSegmentChange}
          />
        </div>

        <SessionFilters
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          selectedDate={selectedDate}
          onClearDate={clearDateFilter}
        />

        {/* Calendar Modal */}
        <Dialog open={showCalendar} onOpenChange={setShowCalendar}>
          <DialogContent className="p-0 overflow-hidden bg-transparent border-none shadow-none sm:max-w-[400px]">
            <DialogHeader className="sr-only">
              <DialogTitle>Select Date</DialogTitle>
            </DialogHeader>
            <MonthCalendar 
              selectedDate={selectedDate} 
              onSelectDate={handleDateSelect} 
              eventDates={eventDates} 
            />
          </DialogContent>
        </Dialog>

        {/* Events List */}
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
              <EventCard key={event.id} event={event} patients={mockPatients} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
