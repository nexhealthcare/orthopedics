"use client"

import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ChevronDown, X } from 'lucide-react'

interface SessionFiltersProps {
  selectedCategory: string | null
  onCategoryChange: (category: string | null) => void
  sortBy: "date" | "alphabetical"
  onSortChange: (sort: "date" | "alphabetical") => void
  timeFilter: "all" | "today" | "week" | "month"
  onTimeFilterChange: (filter: "all" | "today" | "week" | "month") => void
  selectedDate: Date | null
  onClearDate: () => void
}

const categories = ["Hip Surgery", "Knee Surgery", "Shoulder Arthroscopy", "Spinal Fusion"]

export function SessionFilters({
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  timeFilter,
  onTimeFilterChange,
  selectedDate,
  onClearDate,
}: SessionFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* Today Filter */}
      <Badge
        variant={timeFilter === "today" && !selectedDate ? "default" : "outline"}
        className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto"
        onClick={() => {
          onTimeFilterChange("today")
          onClearDate()
        }}
      >
        Today
      </Badge>

      {/* This Week Filter */}
      <Badge
        variant={timeFilter === "week" && !selectedDate ? "default" : "outline"}
        className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto"
        onClick={() => {
          onTimeFilterChange("week")
          onClearDate()
        }}
      >
        This week
      </Badge>

      {/* All Filter */}
      <Badge
        variant={timeFilter === "all" && !selectedDate ? "default" : "outline"}
        className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto"
        onClick={() => {
          onTimeFilterChange("all")
          onClearDate()
        }}
      >
        All
      </Badge>

      {/* Category Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Badge variant="outline" className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto">
            {selectedCategory || "Categories"}
            <ChevronDown className="ml-1 h-3 w-3" />
          </Badge>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => onCategoryChange(null)}>All Categories</DropdownMenuItem>
          {categories.map((category) => (
            <DropdownMenuItem key={category} onClick={() => onCategoryChange(category)}>
              {category}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Sort By Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Badge variant="outline" className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto">
            Sort by
            <ChevronDown className="ml-1 h-3 w-3" />
          </Badge>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => onSortChange("date")}>Date: Latest first</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onSortChange("alphabetical")}>Alphabetical</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Date Filter */}
      {selectedDate && (
        <Badge
          variant="default"
          className="cursor-pointer hover:bg-primary/90 transition-colors px-3 py-1.5 h-auto gap-1"
          onClick={onClearDate}
        >
          {selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          <X className="h-3 w-3 ml-1" />
        </Badge>
      )}
    </div>
  )
}
