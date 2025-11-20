"use client"

import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ChevronDown } from "lucide-react"

interface SessionFiltersProps {
  selectedCategory: string | null
  onCategoryChange: (category: string | null) => void
  sortBy: "date" | "alphabetical"
  onSortChange: (sort: "date" | "alphabetical") => void
  timeFilter: "all" | "week" | "month"
  onTimeFilterChange: (filter: "all" | "week" | "month") => void
}

const categories = ["Hip Surgery", "Knee Surgery", "Shoulder Arthroscopy", "Spinal Fusion"]

export function SessionFilters({
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  timeFilter,
  onTimeFilterChange,
}: SessionFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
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

      {/* This Week Filter */}
      <Badge
        variant={timeFilter === "week" ? "default" : "outline"}
        className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto"
        onClick={() => onTimeFilterChange(timeFilter === "week" ? "all" : "week")}
      >
        This week
      </Badge>

      {/* This Month Filter */}
      <Badge
        variant={timeFilter === "month" ? "default" : "outline"}
        className="cursor-pointer hover:bg-accent transition-colors px-3 py-1.5 h-auto"
        onClick={() => onTimeFilterChange(timeFilter === "month" ? "all" : "month")}
      >
        This month
      </Badge>
    </div>
  )
}
