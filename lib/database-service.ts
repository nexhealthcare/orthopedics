import { getSupabaseBrowserClient } from "./supabase-client"
import { getSupabaseServerClient } from "./supabase-server"
import type { Event, Patient, FollowUp } from "./types"

// Helper to convert database surgery to Event type
function surgeryToEvent(surgery: any, patient: any): Event {
  const audioRecordings = surgery.audio_url 
    ? [{
        id: surgery.id,
        audioUrl: surgery.audio_url,
        timestamp: surgery.updated_at || surgery.created_at,
        duration: surgery.duration || 0,
        transcription: surgery.transcription || undefined
      }]
    : []

  return {
    id: surgery.id,
    startTime: surgery.procedure_date,
    endTime: surgery.procedure_date,
    location: "Operating Theatre",
    type: surgery.procedure_name,
    title: surgery.procedure_name,
    patientId: surgery.patient_id,
    surgeon: "Dr. A. Reynolds", // This should come from profiles
    description: surgery.notes || "",
    status: new Date(surgery.procedure_date) < new Date() ? "Completed" : "Scheduled",
    audioRecordings,
    clinicalNotes: surgery.notes ? surgery.notes.split(". ").filter(Boolean) : [],
    soapSummary: surgery.soap_summary || undefined,
  }
}

// Helper to convert database patient to Patient type
function dbPatientToPatient(patient: any): Patient {
  return {
    id: patient.id,
    firstName: patient.first_name,
    lastName: patient.last_name,
    mrn: patient.mrn,
    dob: patient.date_of_birth,
    gender: "Unknown", // Not in current schema
    phone: patient.phone || "",
    email: patient.email || "",
    notes: "",
    happinessScore: 7, // Default value
  }
}

// Fetch all events/surgeries for the current user
export async function fetchEvents(isServer = false): Promise<Event[]> {
  try {
    console.log("[v0] Fetching events from Supabase...")
    const supabase = isServer ? await getSupabaseServerClient() : getSupabaseBrowserClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    console.log("[v0] Current user:", user?.id, userError)
    
    const { data: surgeries, error: surgeriesError } = await supabase
      .from("surgeries")
      .select(`
        *,
        patients (
          id,
          mrn,
          first_name,
          last_name,
          date_of_birth,
          phone,
          email
        )
      `)
      .order("procedure_date", { ascending: false })

    if (surgeriesError) {
      console.error("[v0] Error fetching surgeries:", surgeriesError)
      console.error("[v0] Error details:", JSON.stringify(surgeriesError, null, 2))
      return []
    }

    console.log("[v0] Fetched surgeries count:", surgeries?.length || 0)
    return (surgeries || []).map((surgery) => surgeryToEvent(surgery, surgery.patients))
  } catch (error) {
    console.error("[v0] Error in fetchEvents:", error)
    return []
  }
}

// Fetch a single event/surgery by ID
export async function fetchEventById(id: string, isServer = false): Promise<Event | null> {
  try {
    const supabase = isServer ? await getSupabaseServerClient() : getSupabaseBrowserClient()
    
    const { data: surgery, error } = await supabase
      .from("surgeries")
      .select(`
        *,
        patients (
          id,
          mrn,
          first_name,
          last_name,
          date_of_birth,
          phone,
          email
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Error fetching surgery:", error)
      return null
    }

    return surgeryToEvent(surgery, surgery.patients)
  } catch (error) {
    console.error("[v0] Error in fetchEventById:", error)
    return null
  }
}

// Fetch all patients for the current user
export async function fetchPatients(isServer = false): Promise<Patient[]> {
  try {
    console.log("[v0] Fetching patients from Supabase...")
    const supabase = isServer ? await getSupabaseServerClient() : getSupabaseBrowserClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    console.log("[v0] Current user for patients:", user?.id, userError)
    
    const { data: patients, error } = await supabase
      .from("patients")
      .select("*")
      .order("last_name", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching patients:", error)
      console.error("[v0] Error details:", JSON.stringify(error, null, 2))
      return []
    }

    console.log("[v0] Fetched patients count:", patients?.length || 0)
    return (patients || []).map(dbPatientToPatient)
  } catch (error) {
    console.error("[v0] Error in fetchPatients:", error)
    return []
  }
}

// Fetch a single patient by ID
export async function fetchPatientById(id: string, isServer = false): Promise<Patient | null> {
  try {
    const supabase = isServer ? await getSupabaseServerClient() : getSupabaseBrowserClient()
    
    const { data: patient, error } = await supabase
      .from("patients")
      .select("*")
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Error fetching patient:", error)
      return null
    }

    return dbPatientToPatient(patient)
  } catch (error) {
    console.error("[v0] Error in fetchPatientById:", error)
    return null
  }
}

// Fetch all follow-up appointments for the current user
export async function fetchFollowUps(isServer = false): Promise<FollowUp[]> {
  try {
    console.log("[v0] Fetching follow-ups from Supabase...")
    const supabase = isServer ? await getSupabaseServerClient() : getSupabaseBrowserClient()
    
    const { data: followUps, error } = await supabase
      .from("follow_ups")
      .select(`
        *,
        surgeries (
          id,
          procedure_name,
          procedure_date,
          patient_id,
          patients (
            id,
            mrn,
            first_name,
            last_name,
            date_of_birth,
            phone,
            email
          )
        )
      `)
      .order("scheduled_date", { ascending: true })

    if (error) {
      console.error("[v0] Error fetching follow-ups:", error)
      return []
    }

    console.log("[v0] Fetched follow-ups count:", followUps?.length || 0)
    
    return (followUps || []).map((fu: any) => {
      const scheduledDate = new Date(fu.scheduled_date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      scheduledDate.setHours(0, 0, 0, 0)
      
      const daysUntil = Math.ceil((scheduledDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      
      let status = fu.status
      // Auto-calculate status based on dates if not completed
      if (status !== 'completed' && status !== 'unassigned') {
        if (daysUntil < 0) {
          status = 'overdue'
        } else if (daysUntil <= 1) {
          status = 'pending'
        } else {
          status = 'scheduled'
        }
      }
      
      return {
        id: fu.id,
        surgeryId: fu.surgery_id,
        patientId: fu.surgeries?.patient_id,
        patient: dbPatientToPatient(fu.surgeries?.patients),
        monthMarker: fu.month_marker,
        scheduledDate: fu.scheduled_date,
        status,
        completedAt: fu.completed_at,
        daysUntil,
        surgery: {
          procedureName: fu.surgeries?.procedure_name || "",
          procedureDate: fu.surgeries?.procedure_date || "",
        },
      }
    })
  } catch (error) {
    console.error("[v0] Error in fetchFollowUps:", error)
    return []
  }
}

export async function saveSOAPSummary(surgeryId: string, soapSummary: string, isServer = false): Promise<boolean> {
  try {
    console.log("[v0] Saving SOAP summary for surgery:", surgeryId)
    const supabase = isServer ? await getSupabaseServerClient() : getSupabaseBrowserClient()
    
    const { error } = await supabase
      .from("surgeries")
      .update({ soap_summary: soapSummary })
      .eq("id", surgeryId)

    if (error) {
      console.error("[v0] Error saving SOAP summary:", error)
      return false
    }

    console.log("[v0] SOAP summary saved successfully")
    return true
  } catch (error) {
    console.error("[v0] Error in saveSOAPSummary:", error)
    return false
  }
}
