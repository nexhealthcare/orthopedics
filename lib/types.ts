export type ProcedureType = "Hip Surgery" | "Knee Surgery" | "Shoulder Arthroscopy" | "Spinal Fusion" | "General"

export type Event = {
  id: string
  startTime: string // ISO date-time
  endTime?: string // ISO date-time
  location: string // e.g., "Operating Theatre 3"
  type: ProcedureType
  title: string // e.g., "Total Hip Replacement"
  patientId: string
  surgeon: string
  description: string
  status: "Scheduled" | "Completed" | "Cancelled"
  notes?: string
  clinicalNotes?: string[] // Key clinical points for the procedure
  audioRecordings?: AudioRecording[] // Added audio recordings array to store post-op audio entries
  soapSummary?: string // Added soapSummary field to store AI-generated SOAP notes
}

export type AudioRecording = {
  id: string
  timestamp: string // ISO date-time
  duration: number // in seconds
  transcription?: string
  audioUrl?: string
}

export type Patient = {
  id: string
  firstName: string
  lastName: string
  mrn?: string
  dob?: string // YYYY-MM-DD
  gender?: string // Added gender field
  phone?: string
  email?: string
  notes?: string
  happinessScore?: number // Added happiness score field (1-10)
}

export type User = {
  name: string
  role: string
  email: string
  preferences: {
    timeFormat: "12h" | "24h"
    theme: "system" | "light" | "dark"
    notifications: boolean
  }
}

export type TreatmentPlan = {
  id: string
  patientId: string
  type: "Standard" | "Custom"
  milestones: TreatmentMilestone[]
  createdAt: string
}

export type TreatmentMilestone = {
  id: string
  date: string
  type: string
  label: string
}

export type FollowUp = {
  id: string
  surgeryId: string
  patientId: string
  patient: Patient
  monthMarker: number // 1, 3, 6, 12, 18, 24
  scheduledDate: string // YYYY-MM-DD
  status: "scheduled" | "pending" | "overdue" | "completed" | "unassigned"
  completedAt?: string
  daysUntil?: number // negative if overdue, positive if upcoming
  surgery?: {
    procedureName: string
    procedureDate: string
  }
}
