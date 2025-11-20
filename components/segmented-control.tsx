"use client"

import { cn } from "@/lib/utils"

interface SegmentedControlProps {
  options: { label: string; value: string }[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function SegmentedControl({ options, value, onChange, className }: SegmentedControlProps) {
  return (
    <div className={cn("flex items-center bg-muted rounded-xl p-1 gap-1 w-full", className)} role="tablist">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex-1 py-2 rounded-lg text-sm font-medium transition-all min-h-[44px] text-center px-2",
            value === option.value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          role="tab"
          aria-selected={value === option.value}
          aria-label={option.label}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
