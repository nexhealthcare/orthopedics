"use client"

import { useState, useMemo, useEffect } from "react"
import { AppHeader } from "@/components/app-header"
import { PatientRow } from "@/components/patient-row"
import { mockPatients } from "@/lib/mock-data"
import { Input } from "@/components/ui/input"
import { Search, Clock, Check, AlertCircle, InfoIcon } from 'lucide-react'
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { SegmentedControl } from "@/components/segmented-control"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function FollowUpProgressRing({ patientId, status }: { patientId: string; status?: "pending" | "unassigned" | "completed" }) {
  const [completedMilestones, setCompletedMilestones] = useState(0)
  const [totalMilestones, setTotalMilestones] = useState(0)

  useEffect(() => {
    const loadProgress = () => {
      const storedPlan = localStorage.getItem(`treatment_plan_${patientId}`)
      if (storedPlan) {
        try {
          const plan = JSON.parse(storedPlan)
          const total = plan.milestones?.length || 0
          const completed = plan.milestones?.filter((m: any) => m.completed).length || 0
          setTotalMilestones(total)
          setCompletedMilestones(completed)
        } catch (e) {
          setTotalMilestones(0)
          setCompletedMilestones(0)
        }
      } else {
        setTotalMilestones(0)
        setCompletedMilestones(0)
      }
    }

    loadProgress()

    const handleUpdate = (e: CustomEvent) => {
      if (e.detail.patientId === patientId) {
        loadProgress()
      }
    }

    window.addEventListener("treatmentPlanUpdated" as any, handleUpdate)
    return () => window.removeEventListener("treatmentPlanUpdated" as any, handleUpdate)
  }, [patientId])

  const showNA = totalMilestones === 0
  const isComplete = totalMilestones > 0 && completedMilestones === totalMilestones
  const progressPercent = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0
  const circumference = 2 * Math.PI * 14
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference

  const isUnassigned = status === "unassigned"

  const ringContent = (
    <div className="relative w-10 h-10 flex-shrink-0">
      <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          className={showNA || isUnassigned ? "stroke-amber-500" : isComplete ? "stroke-green-500" : "stroke-primary"}
          strokeWidth="2.5"
          opacity="0.2"
        />
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          className={showNA || isUnassigned ? "stroke-amber-500" : isComplete ? "stroke-green-500" : "stroke-primary"}
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={showNA || isUnassigned ? 0 : strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {isUnassigned ? (
          <InfoIcon className="h-4 w-4 text-amber-500" strokeWidth={2.5} />
        ) : isComplete ? (
          <Check className="h-4 w-4 text-green-500" strokeWidth={3} />
        ) : (
          <span className="text-[10px] font-semibold">
            {showNA ? "N/A" : `${completedMilestones}/${totalMilestones}`}
          </span>
        )}
      </div>
    </div>
  )

  if (isUnassigned) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {ringContent}
          </TooltipTrigger>
          <TooltipContent>
            <p>Treatment plan is unassigned.</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return ringContent
}

function HappinessScoreRing({ patientId }: { patientId: string }) {
  const [happinessScore, setHappinessScore] = useState(5)

  useEffect(() => {
    const loadScore = () => {
      const storedScore = localStorage.getItem(`happiness_score_${patientId}`)
      if (storedScore) {
        setHappinessScore(Number.parseInt(storedScore, 10))
      } else {
        const patient = mockPatients.find((p) => p.id === patientId)
        if (patient?.happinessScore) {
          setHappinessScore(patient.happinessScore)
        }
      }
    }

    loadScore()

    const handleUpdate = (e: CustomEvent) => {
      if (e.detail.patientId === patientId) {
        loadScore()
      }
    }

    window.addEventListener("happinessScoreUpdated" as any, handleUpdate)
    return () => window.removeEventListener("happinessScoreUpdated" as any, handleUpdate)
  }, [patientId])

  const getBorderColor = () => {
    if (happinessScore >= 8) return "border-green-500"
    if (happinessScore >= 5) return "border-amber-500"
    return "border-red-500"
  }

  return (
    <div
      className={`w-10 h-10 rounded-full border-2 ${getBorderColor()} flex items-center justify-center flex-shrink-0`}
    >
      <span className="text-sm font-semibold">{happinessScore}</span>
    </div>
  )
}

export default function PatientsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [followUpStatus, setFollowUpStatus] = useState<"pending" | "unassigned" | "completed">("pending")

  useEffect(() => {
    const initializeTreatmentPlans = () => {
      mockPatients.forEach((patient) => {
        const existingPlan = localStorage.getItem(`patient-treatment-plan-${patient.id}`)
        
        // Skip if already initialized (don't overwrite user changes)
        if (existingPlan) return
        
        const mayStartDate = "May 15, 2025"
        
        // Define different stages for different patients
        let totalMilestones = 6
        let completedMilestones = 0
        let callCompleted: Record<string, boolean> = {
          "1": false,
          "3": false,
          "6": false,
          "12": false,
          "18": false,
          "24": false,
        }
        
        // Group 1: Completed all milestones (pt_101, pt_102, pt_103)
        if (["pt_101", "pt_102", "pt_103"].includes(patient.id)) {
          completedMilestones = 6
          callCompleted = {
            "1": true,
            "3": true,
            "6": true,
            "12": true,
            "18": true,
            "24": true,
          }
        }
        // Group 2: Half completed - up to 6 months (pt_104, pt_105, pt_106)
        else if (["pt_104", "pt_105", "pt_106"].includes(patient.id)) {
          completedMilestones = 3
          callCompleted = {
            "1": true,
            "3": true,
            "6": true,
            "12": false,
            "18": false,
            "24": false,
          }
        }
        // Group 3: Just started - only 1 month (pt_107, pt_108, pt_109)
        else if (["pt_107", "pt_108", "pt_109"].includes(patient.id)) {
          completedMilestones = 1
          callCompleted = {
            "1": true,
            "3": false,
            "6": false,
            "12": false,
            "18": false,
            "24": false,
          }
        }
        // Group 4: Plan created but no calls completed yet (remaining patients)
        else {
          completedMilestones = 0
          callCompleted = {
            "1": false,
            "3": false,
            "6": false,
            "12": false,
            "18": false,
            "24": false,
          }
        }
        
        const planData = {
          totalMilestones,
          completedMilestones,
          isCustomPlan: false,
          startDate: mayStartDate,
          callCompleted,
        }
        
        localStorage.setItem(`patient-treatment-plan-${patient.id}`, JSON.stringify(planData))
      })
    }

    // Only run initialization once on mount
    const hasInitialized = localStorage.getItem('treatment-plans-initialized')
    if (!hasInitialized) {
      initializeTreatmentPlans()
      localStorage.setItem('treatment-plans-initialized', 'true')
    }
  }, [])

  const followUpPatients = useMemo(() => {
    return mockPatients
      .filter((p) => ["pt_101", "pt_103", "pt_110", "pt_118"].includes(p.id))
      .map((patient) => ({
        patient,
        action:
          patient.id === "pt_101"
            ? "6-month checkup overdue"
            : patient.id === "pt_103"
              ? "3-month follow-up scheduled for tomorrow"
              : patient.id === "pt_110"
                ? "Post-op appointment pending"
                : "1-month milestone approaching",
        completedAction:
          patient.id === "pt_118"
            ? "Procedure completed 2 days ago"
            : "Procedure completed 2 days ago",
        dueDate:
          patient.id === "pt_101"
            ? "2 days overdue"
            : patient.id === "pt_103"
              ? "Tomorrow"
              : patient.id === "pt_110"
                ? "Pending"
                : "In 3 days",
        status:
          patient.id === "pt_101" || patient.id === "pt_103"
            ? ("pending" as const)
            : patient.id === "pt_110"
              ? ("unassigned" as const)
              : ("completed" as const),
      }))
  }, [])

  const filteredFollowUpPatients = useMemo(() => {
    return followUpPatients.filter(({ status }) => status === followUpStatus)
  }, [followUpPatients, followUpStatus])

  const sortedPatients = useMemo(() => {
    return [...mockPatients].sort((a, b) => {
      const lastNameCompare = a.lastName.localeCompare(b.lastName)
      if (lastNameCompare !== 0) return lastNameCompare
      return a.firstName.localeCompare(b.firstName)
    })
  }, [])

  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return sortedPatients

    const query = searchQuery.toLowerCase()
    return sortedPatients.filter((patient) => {
      const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase()
      const mrn = patient.mrn?.toLowerCase() || ""
      return fullName.includes(query) || mrn.includes(query)
    })
  }, [sortedPatients, searchQuery])

  const groupedPatients = useMemo(() => {
    const groups: Record<string, typeof filteredPatients> = {}
    filteredPatients.forEach((patient) => {
      const letter = patient.lastName[0].toUpperCase()
      if (!groups[letter]) {
        groups[letter] = []
      }
      groups[letter].push(patient)
    })
    return groups
  }, [filteredPatients])

  return (
    <div>
      <AppHeader title="Follow-up" />

      <main className="px-4 py-6 space-y-6">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search by name or MRN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
            aria-label="Search patients"
          />
        </div>

        <div className="space-y-3">
          <SegmentedControl
            options={[
              { label: "Pending", value: "pending" },
              { label: "Unassigned", value: "unassigned" },
              { label: "Past Sessions", value: "completed" },
            ]}
            value={followUpStatus}
            onChange={(value) => setFollowUpStatus(value as "pending" | "unassigned" | "completed")}
            className="w-full"
          />

          <div className="space-y-2">
            {filteredFollowUpPatients.length === 0 ? (
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription>No patients with {followUpStatus} status.</AlertDescription>
              </Alert>
            ) : (
              filteredFollowUpPatients.map(({ patient, action, status }) => (
                <Link key={patient.id} href={`/patients/${patient.id}`}>
                  <Card className="hover:bg-accent/50 transition-colors cursor-pointer mb-2">
                    <CardContent className="p-4 py-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FollowUpProgressRing patientId={patient.id} status={status} />
                          <div className="text-left">
                            <p className="font-medium">
                              {patient.firstName} {patient.lastName}
                            </p>
                            {followUpStatus === "completed" ? (
                              <p className="text-sm text-muted-foreground">Procedure completed 2 days ago</p>
                            ) : (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="h-3.5 w-3.5" />
                                <span>
                                  {patient.id === "pt_101"
                                    ? "2 days overdue"
                                    : patient.id === "pt_103"
                                      ? "Tomorrow"
                                      : "Pending"}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <HappinessScoreRing patientId={patient.id} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>

        {followUpStatus === "completed" && (
          <>
            {filteredPatients.length === 0 ? (
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertDescription>
                  {searchQuery ? "No patients found matching your search." : "No patients in database."}
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-1">
                {Object.entries(groupedPatients)
                  .sort()
                  .map(([letter, patients]) => (
                    <div key={letter}>
                      <div className="space-y-1">
                        {patients.map((patient) => (
                          <PatientRow key={patient.id} patient={patient} />
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
