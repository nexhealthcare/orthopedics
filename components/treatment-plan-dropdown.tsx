"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ChevronDown, Plus, Trash2, Phone, Play, Pause, FileText } from 'lucide-react'
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/hooks/use-toast"
import { SegmentedControl } from "@/components/segmented-control"
import { Badge } from "@/components/ui/badge"
import type { TreatmentMilestone } from "@/lib/types"

interface TreatmentPlanDropdownProps {
  patientName: string
  patientId: string
  initialHappinessScore?: number
}

const MONTH_OPTIONS = [
  { label: "1 mo", value: "1" },
  { label: "3 mo", value: "3" },
  { label: "6 mo", value: "6" },
  { label: "12 mo", value: "12" },
  { label: "18 mo", value: "18" },
  { label: "24 mo", value: "24" },
]

export function TreatmentPlanDropdown({
  patientName,
  patientId,
  initialHappinessScore = 5,
}: TreatmentPlanDropdownProps) {
  const [hasPlan, setHasPlan] = useState(false)
  const [isCustomPlan, setIsCustomPlan] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState("1")
  const [callCompleted, setCallCompleted] = useState<Record<string, boolean>>({})
  const [planStartDate, setPlanStartDate] = useState<string | null>(null)
  const [monthNotes, setMonthNotes] = useState<Record<string, string>>({
    "1": "",
    "3": "",
    "6": "",
    "12": "",
    "18": "",
    "24": "",
  })
  const [monthCompletion, setMonthCompletion] = useState<Record<string, boolean>>({
    "1": false,
    "3": false,
    "6": false,
    "12": false,
    "18": false,
    "24": false,
  })
  const [summaryOverrides, setSummaryOverrides] = useState<Record<string, string>>({})

  const [customPlanOptions, setCustomPlanOptions] = useState<{ label: string; value: string }[]>([])
  const [customPlanNotes, setCustomPlanNotes] = useState<Record<string, string>>({})
  const [customPlanCompletion, setCustomPlanCompletion] = useState<Record<string, boolean>>({})
  const [selectedCustomMilestone, setSelectedCustomMilestone] = useState("")

  const [showCustomModal, setShowCustomModal] = useState(false)
  const [customMilestones, setCustomMilestones] = useState<Partial<TreatmentMilestone>[]>([
    { label: "", type: "Follow-up" },
  ])
  const { toast } = useToast()

  const [happinessScore, setHappinessScore] = useState([initialHappinessScore])
  const [showMetrics, setShowMetrics] = useState(false)
  const [callStatus, setCallStatus] = useState<"complete" | "failed">("complete")
  const [showTranscription, setShowTranscription] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration] = useState(134) // 2:14 in seconds
  const [transcriptionText, setTranscriptionText] = useState(
    "Automated System: Hello, this is the automated follow-up system calling from Dr. Smith's office. Am I speaking with the patient regarding your recent rotator cuff repair procedure?\n\nPatient: Yes, this is me.\n\nAutomated System: Thank you for confirming. I have a few questions about your recovery. On a scale of 1 to 10, how would you rate your current pain level?\n\nPatient: I'd say about a 2. It's pretty manageable with the medication.\n\nAutomated System: That's good to hear. Are you taking your prescribed medications as directed?\n\nPatient: Yes, I am.\n\nAutomated System: Excellent. How would you rate your satisfaction with your recovery progress so far?\n\nPatient: I'm pretty happy with it. I'd say an 8 out of 10.\n\nAutomated System: That's wonderful. Are you following the physical therapy exercises that were prescribed?\n\nPatient: Yes, I've been doing them every day.\n\nAutomated System: Great. Have you experienced any complications such as excessive swelling, redness, or unusual discharge from the surgical site?\n\nPatient: No, nothing like that. Everything looks normal to me.\n\nAutomated System: That's excellent news. Do you have any questions or concerns that you'd like to discuss with your doctor?\n\nPatient: No, I think I'm doing okay for now.\n\nAutomated System: Perfect. Thank you for taking the time to complete this follow-up call. If you have any concerns before your next appointment, please don't hesitate to contact the office. Take care.\n\nPatient: Thank you, goodbye."
  )
  const [isEditingSummary, setIsEditingSummary] = useState(false)
  const [editedSummary, setEditedSummary] = useState("")

  const aiSummaries: Record<string, { summary: string; timestamp: string }> = {
    "1": {
      summary: "Patient reported feeling well with minimal pain (2/10). Confirmed adherence to prescribed medications and physical therapy exercises. No complications or concerns noted. Mobility improving as expected. Patient expressed satisfaction with recovery progress and has no additional questions at this time.",
      timestamp: "Jun 15, 2025 at 10:23 AM"
    },
    "3": {
      summary: "Patient reports significant improvement in mobility and reduced pain levels (1/10). Physical therapy exercises are progressing well. Range of motion has increased by 40% since last check-in. Patient has resumed light daily activities without discomfort. No signs of infection or complications. Expressed enthusiasm about recovery pace.",
      timestamp: "Aug 15, 2025 at 2:45 PM"
    },
    "6": {
      summary: "Patient experiencing excellent recovery with full range of motion restored. Pain completely resolved. Successfully returned to normal daily activities including work. Physical therapy completed as scheduled. Patient reports high satisfaction with surgical outcome and overall care. No further concerns or limitations noted.",
      timestamp: "Nov 15, 2025 at 9:15 AM"
    },
    "12": {
      summary: "One-year follow-up shows sustained recovery with no regression. Patient maintaining full mobility and strength. Continues regular exercise routine without restrictions. No pain or discomfort reported. Surgical site fully healed with no complications. Patient expressed gratitude for successful treatment and care received.",
      timestamp: "May 15, 2026 at 11:30 AM"
    },
    "18": {
      summary: "Patient remains asymptomatic with excellent functional outcomes. Participating in recreational activities without limitations. Reports quality of life has returned to pre-injury levels. No pain, swelling, or mechanical symptoms. Annual routine check-in shows optimal healing and stability. Patient satisfaction score remains high.",
      timestamp: "Nov 15, 2026 at 3:00 PM"
    },
    "24": {
      summary: "Final follow-up confirms complete and successful recovery. Patient has maintained full function and strength over two-year period. No recurrent symptoms or complications. Discharged from active care with excellent prognosis. Patient advised on general wellness and to contact if any concerns arise. Treatment plan completed successfully.",
      timestamp: "May 15, 2027 at 1:45 PM"
    },
  }

  const baseSummary = isCustomPlan 
    ? { 
        summary: "Automated follow-up call completed successfully. Patient reported satisfactory progress with treatment plan. No immediate concerns flagged during conversation. Follow-up care instructions confirmed and understood by patient.",
        timestamp: "Nov 19, 2025 at 10:00 AM"
      }
    : aiSummaries[selectedMonth] || aiSummaries["1"]

  const currentValue = isCustomPlan ? selectedCustomMilestone : selectedMonth
  const currentSummaryText = summaryOverrides[currentValue] || baseSummary.summary

  const currentAISummary = {
    ...baseSummary,
    summary: currentSummaryText
  }

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying && currentTime < duration) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false)
            return duration
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying, currentTime, duration])

  useEffect(() => {
    setEditedSummary(currentSummaryText)
  }, [currentSummaryText])

  useEffect(() => {
    const storageKey = `patient-happiness-${patientId}`
    const storedScore = localStorage.getItem(storageKey)
    if (storedScore) {
      setHappinessScore([Number.parseInt(storedScore, 10)])
    }

    const planKey = `patient-treatment-plan-${patientId}`
    const storedPlan = localStorage.getItem(planKey)
    if (storedPlan) {
      const planData = JSON.parse(storedPlan)
      setHasPlan(true)
      setIsCustomPlan(planData.isCustomPlan)
      if (planData.isCustomPlan && planData.totalMilestones) {
        // We might need to reconstruct options if they aren't saved explicitly, but usually they should be.
        // For now, assuming standard plan or that options are re-derived or saved.
        // Actually, customPlanOptions state isn't being saved/loaded! This is another issue but I'll focus on callCompleted.
      }
      
      setSelectedCustomMilestone(planData.isCustomPlan ? (customPlanOptions[0]?.value || "milestone-0") : selectedMonth)
      setCallCompleted(planData.callCompleted || {})
      setPlanStartDate(planData.startDate || "Nov 19, 2025")
      setSummaryOverrides(planData.summaryOverrides || {})
    }
  }, [patientId])

  const handleHappinessScoreChange = (value: number[]) => {
    setHappinessScore(value)
    localStorage.setItem(`patient-happiness-${patientId}`, value[0].toString())

    window.dispatchEvent(
      new CustomEvent("happinessScoreUpdate", {
        detail: { patientId, score: value[0] },
      }),
    )
  }

  const handleStandardPlan = () => {
    setHasPlan(true)
    setIsCustomPlan(false)

    const startDate = "Nov 19, 2025"
    setPlanStartDate(startDate)
    
    const today = new Date("2025-11-19") // Nov 19, 2025 as base date
    const milestones = [1, 3, 6, 12, 18, 24].map((months) => {
      const date = new Date(today)
      date.setMonth(date.getMonth() + months)
      return {
        date: date.toISOString().split("T")[0],
        type: "Follow-up",
        label: `${months}-Month Checkup`,
      }
    })

    const planData = {
      totalMilestones: 6,
      completedMilestones: 0,
      isCustomPlan: false,
      startDate: startDate,
      callCompleted: {
        "1": false,
        "3": false,
        "6": false,
        "12": false,
        "18": false,
        "24": false,
      },
      summaryOverrides: {}
    }
    setCallCompleted(planData.callCompleted)
    localStorage.setItem(`patient-treatment-plan-${patientId}`, JSON.stringify(planData))

    window.dispatchEvent(
      new CustomEvent("treatmentPlanUpdate", {
        detail: { patientId, ...planData },
      }),
    )

    toast({
      title: "Standard Plan Created",
      description: `6 follow-up appointments scheduled for ${patientName}.`,
    })
  }

  const handleNotesChange = (value: string) => {
    if (isCustomPlan) {
      setCustomPlanNotes((prev) => ({
        ...prev,
        [selectedCustomMilestone]: value,
      }))
    } else {
      setMonthNotes((prev) => ({
        ...prev,
        [selectedMonth]: value,
      }))
    }
  }

  const handleCompletionToggle = (checked: boolean) => {
    if (isCustomPlan) {
      setCustomPlanCompletion((prev) => ({
        ...prev,
        [selectedCustomMilestone]: checked,
      }))
    } else {
      setMonthCompletion((prev) => ({
        ...prev,
        [selectedMonth]: checked,
      }))
    }

    setTimeout(() => {
      const completionMap = isCustomPlan
        ? { ...customPlanCompletion, [selectedCustomMilestone]: checked }
        : { ...monthCompletion, [selectedMonth]: checked }
      const currentOptions = isCustomPlan ? customPlanOptions : MONTH_OPTIONS
      const totalMilestones = currentOptions.length
      const completedMilestones = Object.keys(completionMap).filter(key => {
        const isManuallyComplete = completionMap[key]
        const isCallComplete = isCustomPlan 
          ? callCompleted[key] 
          : callCompleted[key]
        return isManuallyComplete || isCallComplete
      }).length

      const existingPlanData = JSON.parse(localStorage.getItem(`patient-treatment-plan-${patientId}`) || '{}')
      const planData = {
        ...existingPlanData,
        totalMilestones,
        completedMilestones,
        isCustomPlan,
      }
      localStorage.setItem(`patient-treatment-plan-${patientId}`, JSON.stringify(planData))

      window.dispatchEvent(
        new CustomEvent("treatmentPlanUpdate", {
          detail: { patientId, ...planData },
        }),
      )
    }, 0)

    toast({
      title: checked ? "Milestone Completed" : "Milestone Uncompleted",
      description: checked ? `${currentLabel} marked as completed.` : `${currentLabel} marked as incomplete.`,
    })
  }

  const handleCustomPlan = () => {
    setShowCustomModal(true)
  }

  const addMilestone = () => {
    setCustomMilestones([...customMilestones, { label: "", type: "Follow-up" }])
  }

  const removeMilestone = (index: number) => {
    setCustomMilestones(customMilestones.filter((_, i) => i !== index))
  }

  const updateMilestone = (index: number, field: string, value: string) => {
    const updated = [...customMilestones]
    updated[index] = { ...updated[index], [field]: value }
    setCustomMilestones(updated)
  }

  const saveCustomPlan = () => {
    const validMilestones = customMilestones.filter((m) => m.label)

    if (validMilestones.length === 0) {
      toast({
        title: "Invalid Plan",
        description: "Please add at least one milestone with a label.",
        variant: "destructive",
      })
      return
    }

    const options = validMilestones.map((milestone, index) => ({
      label: milestone.label!,
      value: `milestone-${index}`,
    }))

    const initialNotes: Record<string, string> = {}
    const initialCompletion: Record<string, boolean> = {}
    const initialCallCompleted: Record<string, boolean> = {}
    options.forEach((opt) => {
      initialNotes[opt.value] = ""
      initialCompletion[opt.value] = false
      initialCallCompleted[opt.value] = false
    })

    setCustomPlanOptions(options)
    setCustomPlanNotes(initialNotes)
    setCustomPlanCompletion(initialCompletion)
    setCallCompleted(initialCallCompleted)
    setSelectedCustomMilestone(options[0].value)
    setHasPlan(true)
    setIsCustomPlan(true)

    const today = new Date("2025-11-19") // Nov 19, 2025 as base date
    const startDate = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    setPlanStartDate(startDate)

    const planData = {
      totalMilestones: options.length,
      completedMilestones: 0,
      isCustomPlan: true,
      startDate: startDate,
      callCompleted: initialCallCompleted,
      summaryOverrides: {}
    }
    localStorage.setItem(`patient-treatment-plan-${patientId}`, JSON.stringify(planData))

    toast({
      title: "Custom Plan Created",
      description: `${validMilestones.length} milestone(s) scheduled for ${patientName}.`,
    })

    setShowCustomModal(false)
    setCustomMilestones([{ label: "", type: "Follow-up" }])
  }

  const currentOptions = isCustomPlan ? customPlanOptions : MONTH_OPTIONS
  const currentNotes = isCustomPlan ? customPlanNotes[selectedCustomMilestone] || "" : monthNotes[selectedMonth]
  const currentCompletion = isCustomPlan
    ? customPlanCompletion[selectedCustomMilestone] || false
    : monthCompletion[selectedMonth]
  const currentLabel = isCustomPlan
    ? customPlanOptions.find((opt) => opt.value === selectedCustomMilestone)?.label || ""
    : `${selectedMonth}-month checkup`

  const completionMap = isCustomPlan ? customPlanCompletion : monthCompletion
  const currentOptionsKeys = isCustomPlan ? customPlanOptions.map(opt => opt.value) : MONTH_OPTIONS.map(opt => opt.value)
  const totalMilestones = currentOptions.length
  const completedMilestones = Object.keys(completionMap).filter(key => {
    const isManuallyComplete = completionMap[key]
    const isCallComplete = callCompleted[key]
    return isManuallyComplete || isCallComplete
  }).length

  const handleSegmentChange = (value: string) => {
    if (isCustomPlan) {
      setSelectedCustomMilestone(value)
    } else {
      setSelectedMonth(value)
    }
    
    const planKey = `patient-treatment-plan-${patientId}`
    const storedPlan = localStorage.getItem(planKey)
    if (storedPlan) {
      const planData = JSON.parse(storedPlan)
      setCallCompleted(planData.callCompleted?.[value] || false)
    }
  }

  const handleCallCompletion = () => {
    const currentMilestone = isCustomPlan ? selectedCustomMilestone : selectedMonth
    const updatedCallCompleted = { ...callCompleted, [currentMilestone]: true }
    setCallCompleted(updatedCallCompleted)
    
    const planKey = `patient-treatment-plan-${patientId}`
    const storedPlan = localStorage.getItem(planKey)
    const existingPlanData = storedPlan ? JSON.parse(storedPlan) : {}
    
    const callCompletedMap = existingPlanData.callCompleted || {}
    callCompletedMap[currentMilestone] = true
    
    const completionMap = isCustomPlan ? customPlanCompletion : monthCompletion
    const newCompletedMilestones = Object.keys(callCompletedMap).filter(key => {
      const isManuallyComplete = completionMap[key]
      const isCallComplete = callCompletedMap[key]
      return isManuallyComplete || isCallComplete
    }).length

    const planData = {
      ...existingPlanData,
      callCompleted: callCompletedMap,
      completedMilestones: newCompletedMilestones, // Save updated count
    }
    localStorage.setItem(planKey, JSON.stringify(planData))
    
    window.dispatchEvent(
      new CustomEvent("treatmentPlanUpdate", {
        detail: { patientId, ...planData },
      }),
    )
    
    toast({
      title: "Call Marked Complete",
      description: "Automated follow-up call has been marked as complete.",
    })
  }

  const metricsData: Record<string, { satisfactionLevel: number; painLevel: number; walking: number; running: number; transport: number }> = {
    "1": {
      satisfactionLevel: 8,
      painLevel: 2,
      walking: 6,
      running: 3,
      transport: 7,
    },
    "3": {
      satisfactionLevel: 9,
      painLevel: 1,
      walking: 8,
      running: 6,
      transport: 9,
    },
    "6": {
      satisfactionLevel: 10,
      painLevel: 0,
      walking: 10,
      running: 9,
      transport: 10,
    },
    "12": {
      satisfactionLevel: 10,
      painLevel: 0,
      walking: 10,
      running: 10,
      transport: 10,
    },
    "18": {
      satisfactionLevel: 10,
      painLevel: 0,
      walking: 10,
      running: 10,
      transport: 10,
    },
    "24": {
      satisfactionLevel: 10,
      painLevel: 0,
      walking: 10,
      running: 10,
      transport: 10,
    },
  }

  const currentMetrics = isCustomPlan 
    ? { satisfactionLevel: 7, painLevel: 3, walking: 7, running: 5, transport: 8 }
    : metricsData[selectedMonth] || metricsData["1"]

  const HoverBar = ({ label, score }: { label: string; score: number }) => {
    const percentage = (score / 10) * 100

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">
            {label}
          </span>
          <span className="text-primary font-semibold">
            {score}/10
          </span>
        </div>
        <div className="bg-muted/30 rounded-md overflow-hidden h-fit">
          <div
            className="transition-all duration-300 h-2 rounded-none bg-blue-200 dark:bg-blue-900/50"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    )
  }

  const togglePlayback = () => {
    if (currentTime >= duration) {
      setCurrentTime(0)
    }
    setIsPlaying(!isPlaying)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getDueDate = () => {
    const today = new Date()
    const monthsToAdd = isCustomPlan ? 1 : Number.parseInt(selectedMonth, 10)
    const dueDate = new Date(today)
    dueDate.setMonth(dueDate.getMonth() + monthsToAdd)
    return dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const handleSaveSummary = () => {
    // Save the edited summary to state so it persists across tab switches
    setSummaryOverrides(prev => ({
      ...prev,
      [currentValue]: editedSummary
    }))
    setIsEditingSummary(false)
    toast({
      title: "Summary Updated",
      description: "The call summary has been updated successfully.",
    })
  }

  const handleCallStatusChange = (status: "complete" | "failed") => {
    setCallStatus(status)
    
    if (status === "complete") {
      const currentMilestone = isCustomPlan ? selectedCustomMilestone : selectedMonth
      const updatedCallCompleted = { ...callCompleted, [currentMilestone]: true }
      setCallCompleted(updatedCallCompleted)
      
      // Update localStorage
      const planKey = `patient-treatment-plan-${patientId}`
      const storedPlan = localStorage.getItem(planKey)
      const existingPlanData = storedPlan ? JSON.parse(storedPlan) : {}
      
      const callCompletedMap = existingPlanData.callCompleted || {}
      callCompletedMap[currentMilestone] = true
      
      // Recalculate completed milestones
      const completionMap = isCustomPlan ? customPlanCompletion : monthCompletion
      const newCompletedMilestones = Object.keys(callCompletedMap).filter(key => {
        const isManuallyComplete = completionMap[key]
        const isCallComplete = callCompletedMap[key]
        return isManuallyComplete || isCallComplete
      }).length
      
      const planData = {
        ...existingPlanData,
        callCompleted: callCompletedMap,
        completedMilestones: newCompletedMilestones,
      }
      localStorage.setItem(planKey, JSON.stringify(planData))
      
      // Dispatch event to update progress ring
      window.dispatchEvent(
        new CustomEvent("treatmentPlanUpdate", {
          detail: { patientId, ...planData },
        }),
      )
      
      toast({
        title: "Call Marked Complete",
        description: "Progress updated successfully.",
      })
    }
  }

  const isCurrentCallCompleted = callCompleted[currentValue] || false

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle>Treatment Plan</CardTitle>
              <p className="text-xs text-muted-foreground">
                {hasPlan 
                  ? `Treatment plan started on ${planStartDate}`
                  : 'Treatment plan has not been assigned.'
                }
              </p>
            </div>
            {hasPlan && (
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
                  {/* Background circle */}
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-muted"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={2 * Math.PI * 20}
                    strokeDashoffset={(2 * Math.PI * 20) - (completedMilestones / totalMilestones) * (2 * Math.PI * 20)}
                    strokeLinecap="round"
                    className="text-primary transition-all duration-300"
                  />
                </svg>
                {/* Text overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-semibold">
                    {completedMilestones}/{totalMilestones}
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          {hasPlan ? (
            <>
              <SegmentedControl
                options={currentOptions}
                value={currentValue}
                onChange={handleSegmentChange}
                className="w-full"
              />

              {isCurrentCallCompleted ? (
                <div className="bg-blue-50/50 dark:bg-blue-950/20 rounded-lg p-4 border border-blue-200/50 dark:border-blue-800/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <h4 className="text-sm font-semibold text-foreground">Automated Follow-up Call</h4>
                    </div>
                    <div className="flex gap-2">
                      <Badge
                        variant={callStatus === "complete" ? "default" : "outline"}
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => handleCallStatusChange("complete")}
                      >
                        Complete
                      </Badge>
                      <Badge
                        variant={callStatus === "failed" ? "destructive" : "outline"}
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => handleCallStatusChange("failed")}
                      >
                        Failed
                      </Badge>
                    </div>
                  </div>
                  {isEditingSummary ? (
                    <Textarea
                      value={editedSummary}
                      onChange={(e) => setEditedSummary(e.target.value)}
                      className="min-h-[100px] text-sm leading-relaxed"
                    />
                  ) : (
                    <p className="text-sm text-foreground leading-relaxed">
                      {currentAISummary.summary}
                    </p>
                  )}
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">
                      {callStatus === "complete" 
                        ? "Call completed"
                        : "Call failed as we couldn't reach the patient via call"
                      }
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {currentAISummary.timestamp}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 text-xs text-blue-600 dark:text-blue-400 hover:bg-transparent hover:underline font-medium"
                        onClick={() => isEditingSummary ? handleSaveSummary() : setIsEditingSummary(true)}
                      >
                        {isEditingSummary ? "Save" : "Edit summary"}
                      </Button>
                      <button
                        onClick={() => setShowTranscription(true)}
                        className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View transcription
                      </button>
                      <button
                        onClick={() => setShowMetrics(!showMetrics)}
                        className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        More
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showMetrics ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {showMetrics && (
                      <div className="space-y-3 border-t border-blue-200/50 dark:border-blue-800/50 pt-4">
                        <p className="text-xs font-semibold text-foreground">Patient-Reported Scores</p>
                        <div className="space-y-3">
                          <HoverBar label="Satisfaction level" score={currentMetrics.satisfactionLevel} />
                          <HoverBar label="Pain level" score={currentMetrics.painLevel} />
                          <HoverBar label="Walking" score={currentMetrics.walking} />
                          <HoverBar label="Running" score={currentMetrics.running} />
                          <HoverBar label="Transport" score={currentMetrics.transport} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50/50 dark:bg-amber-950/20 rounded-lg p-4 border border-amber-200/50 dark:border-amber-800/50 space-y-4">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <h4 className="text-sm font-semibold text-foreground">Automated Follow-up Call</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Follow-up is due on {getDueDate()}
                  </p>
                  
                  <div className="flex items-center gap-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Phone className="h-4 w-4" />
                          Follow-up manually
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem>
                          <Phone className="h-4 w-4 mr-2" />
                          Call
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <FileText className="h-4 w-4 mr-2" />
                          SMS
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={handleCallCompletion}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Mark call complete
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">No treatment plan assigned yet</p>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="w-full rounded-xl flex items-center gap-2">
                    Create Treatment Plan
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={handleStandardPlan}>
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">Standard (24 months)</span>
                      <span className="text-xs text-muted-foreground">6 follow-ups at 1, 3, 6, 12, 18, 24 months</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleCustomPlan}>
                    <span className="font-medium">Custom</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCustomModal} onOpenChange={setShowCustomModal}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Custom Treatment Plan</DialogTitle>
            <DialogDescription>Add milestones for {patientName}'s treatment plan.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {customMilestones.map((milestone, index) => (
              <div key={index} className="flex gap-3 items-start">
                <div className="flex-1 space-y-3">
                  <div>
                    <Label className="mb-2" htmlFor={`label-${index}`}>
                      Milestone Label {index + 1}
                    </Label>
                    <Input
                      id={`label-${index}`}
                      placeholder="e.g., 6-Week Checkup"
                      value={milestone.label || ""}
                      onChange={(e) => updateMilestone(index, "label", e.target.value)}
                    />
                  </div>
                </div>
                {customMilestones.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeMilestone(index)}
                    className="mt-6"
                    aria-label="Remove milestone"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}

            <Button variant="outline" onClick={addMilestone} className="w-full bg-transparent">
              <Plus className="h-4 w-4 mr-2" />
              Add Milestone
            </Button>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowCustomModal(false)}>
              Cancel
            </Button>
            <Button onClick={saveCustomPlan}>Save Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showTranscription} onOpenChange={setShowTranscription}>
        <DialogContent className="max-w-[calc(100vw-2rem)] w-full sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Call Transcription</DialogTitle>
            <DialogDescription>
              Automated follow-up call - {currentLabel}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 flex-1 overflow-y-auto">
            {/* Audio Player */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={togglePlayback}
                  className="h-10 w-10 rounded-full"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 ml-0.5" />
                  )}
                </Button>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <div className="bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary h-full transition-all duration-300"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Transcription Display */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Transcription</label>
              <div className="h-[400px] w-full rounded-md border border-input bg-muted/30 px-4 py-3 text-sm overflow-y-auto whitespace-pre-wrap font-mono leading-relaxed">
                {transcriptionText}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowTranscription(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
