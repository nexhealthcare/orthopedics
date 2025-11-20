"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { isSameDay, isToday } from "@/lib/date-utils"

interface MonthCalendarProps {
  selectedDate: Date | null
  onSelectDate: (date: Date) => void
  eventDates: Date[]
}

export function MonthCalendar({ selectedDate, onSelectDate, eventDates }: MonthCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startDayOfWeek = firstDay.getDay()

    return { daysInMonth, startDayOfWeek, year, month }
  }

  const { daysInMonth, startDayOfWeek, year, month } = getDaysInMonth(currentMonth)

  const monthName = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  const hasEvent = (day: number) => {
    const date = new Date(year, month, day)
    return eventDates.some((eventDate) => isSameDay(eventDate, date))
  }

  const isSelected = (day: number) => {
    if (!selectedDate) return false
    const date = new Date(year, month, day)
    return isSameDay(date, selectedDate)
  }

  const isTodayDate = (day: number) => {
    const date = new Date(year, month, day)
    return isToday(date)
  }

  const handleDateClick = (day: number) => {
    const date = new Date(year, month, day)
    onSelectDate(date)
  }

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">{monthName}</h3>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={goToPreviousMonth}
            className="h-9 w-9"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={goToNextMonth} className="h-9 w-9" aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Day headers */}
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}

        {/* Empty cells for days before month starts */}
        {Array.from({ length: startDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Days of month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const hasDot = hasEvent(day)
          const isSelectedDay = isSelected(day)
          const isTodayDay = isTodayDate(day)

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              className={cn(
                "relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm font-medium transition-colors min-h-[44px]",
                isSelectedDay
                  ? "bg-primary text-primary-foreground"
                  : isTodayDay
                    ? "bg-accent text-accent-foreground ring-2 ring-primary/50"
                    : "hover:bg-accent text-foreground",
              )}
              aria-label={`${monthName} ${day}`}
              aria-pressed={isSelectedDay}
            >
              {day}
              {hasDot && !isSelectedDay && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" aria-label="Has events" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
