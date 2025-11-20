"use client"

import { useState, useEffect } from "react"
import type { Patient } from "@/lib/types"
import { formatLongDate } from "@/lib/date-utils"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

interface PatientRowProps {
  patient: Patient
}

function getHappinessScoreColor(score: number | undefined): string {
  if (!score) return "border-border"
  if (score >= 8) return "border-green-500"
  if (score >= 5) return "border-amber-500"
  return "border-red-500"
}

export function PatientRow({ patient }: PatientRowProps) {
  const [currentScore, setCurrentScore] = useState(patient.happinessScore || 5)
  const [completedMilestones, setCompletedMilestones] = useState(0)
  const [totalMilestones, setTotalMilestones] = useState(0)

  useEffect(() => {
    // Check localStorage for updated score
    const storageKey = `patient-happiness-${patient.id}`
    const storedScore = localStorage.getItem(storageKey)
    if (storedScore) {
      setCurrentScore(Number.parseInt(storedScore, 10))
    }

    const planStorageKey = `patient-treatment-plan-${patient.id}`
    const storedPlan = localStorage.getItem(planStorageKey)
    if (storedPlan) {
      const planData = JSON.parse(storedPlan)
      setTotalMilestones(planData.totalMilestones || 0)
      setCompletedMilestones(planData.completedMilestones || 0)
    }

    // Listen for updates from treatment plan component
    const handleScoreUpdate = (event: Event) => {
      const customEvent = event as CustomEvent
      if (customEvent.detail.patientId === patient.id) {
        setCurrentScore(customEvent.detail.score)
      }
    }

    const handlePlanUpdate = (event: Event) => {
      const customEvent = event as CustomEvent
      if (customEvent.detail.patientId === patient.id) {
        setTotalMilestones(customEvent.detail.totalMilestones || 0)
        setCompletedMilestones(customEvent.detail.completedMilestones || 0)
      }
    }

    window.addEventListener("happinessScoreUpdate", handleScoreUpdate)
    window.addEventListener("treatmentPlanUpdate", handlePlanUpdate)
    return () => {
      window.removeEventListener("happinessScoreUpdate", handleScoreUpdate)
      window.removeEventListener("treatmentPlanUpdate", handlePlanUpdate)
    }
  }, [patient.id])

  const completionPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0
  const circumference = 2 * Math.PI * 16 // radius = 16 for smaller ring
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference

  const showNA = totalMilestones === 0
  const isCompleted = totalMilestones > 0 && completedMilestones === totalMilestones

  return (
    <Link href={`/patients/${patient.id}`}>
      <div className="flex items-center gap-4 p-4 hover:bg-accent rounded-xl transition-colors cursor-pointer min-h-[60px] bg-card my-0 mb-2 border border-border">
        <div className="flex-shrink-0 w-10 h-10 relative">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 40 40">
            {/* Background circle */}
            <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted" />
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={cn(
                "transition-all duration-300",
                isCompleted ? "text-green-500" : showNA ? "text-amber-500" : "text-primary",
              )}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            {isCompleted ? (
              <Check className="h-5 w-5 text-green-500" strokeWidth={3} />
            ) : (
              <span className="text-[10px] font-semibold">
                {showNA ? "N/A" : `${completedMilestones}/${totalMilestones}`}
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground">
            {patient.firstName} {patient.lastName}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {patient.mrn && <span>{patient.mrn}</span>}
            {patient.mrn && patient.dob && <span>·</span>}
            {patient.dob && <span>{formatLongDate(new Date(patient.dob))}</span>}
          </div>
        </div>

        {currentScore !== undefined && (
          <div className="flex-shrink-0">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border-2",
                getHappinessScoreColor(currentScore),
              )}
            >
              <span className="text-sm font-semibold text-foreground">{currentScore}</span>
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}
