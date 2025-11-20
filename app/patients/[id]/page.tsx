'use client'

import { AppHeader } from "@/components/app-header"
import { mockPatients } from "@/lib/mock-data"
import { formatLongDate } from "@/lib/date-utils"
import { Card, CardContent } from "@/components/ui/card"
import { TreatmentPlanDropdown } from "@/components/treatment-plan-dropdown"
import { SegmentedControl } from "@/components/segmented-control"
import { Phone, Mail, Calendar, FileText, ChevronDown, Scissors, Clock, Stethoscope, User } from 'lucide-react'
import { notFound } from 'next/navigation'
import { useState } from 'react'

export default function PatientDetailPage({ params }: { params: { id: string } }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeInfoTab, setActiveInfoTab] = useState("procedure")
  
  const patient = mockPatients.find((p) => p.id === params.id)

  if (!patient) {
    notFound()
  }

  return (
    <div>
      <AppHeader 
        title="Patient Details" 
        backButton={{ href: "/patients", label: "Back to Patients" }} 
        showFollowUp={true}
      />

      <main className="px-4 py-2 space-y-3">
        {/* Patient Header with collapsible details */}
        <Card className="border-border shadow-none mb-2 border-none border-0">
          <CardContent className="p-4 py-0">
            <div className="flex justify-between gap-4 items-center py-0">
              <div className="flex gap-4 justify-start flex-row items-center">
                {/* Patient Happiness Score - moved from right */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className="relative w-20 h-20">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="text-muted"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray={`${(patient.happinessScore / 10) * 100}, 100`}
                        strokeLinecap="round"
                        className={
                          patient.happinessScore >= 8
                            ? "text-green-500"
                            : patient.happinessScore >= 5
                            ? "text-amber-500"
                            : "text-red-500"
                        }
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold">{patient.happinessScore}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-left">
                  <h2 className="font-bold text-balance text-lg">
                    {patient.firstName} {patient.lastName}
                  </h2>
                  {patient.mrn && <p className="text-muted-foreground mt-1 text-sm">{patient.mrn}</p>}
                </div>
              </div>
              
              {/* Expand button - moved from bottom to right */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2 text-sm text-primary hover:underline flex-shrink-0"
              >
                <span className="font-medium">{isExpanded ? 'Collapse' : 'Expand'}</span>
                <ChevronDown 
                  className={`h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isExpanded ? 'rotate-180' : ''}`} 
                />
              </button>
            </div>

            <div 
              className={`grid transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="space-y-4 border-border border-t-0 mt-2 pt-4 pb-0">
                  {patient.dob && (
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm text-muted-foreground">Date of Birth</p>
                        <p className="font-medium text-foreground">{formatLongDate(new Date(patient.dob))}</p>
                      </div>
                    </div>
                  )}

                  {patient.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <a href={`tel:${patient.phone}`} className="font-medium text-primary hover:underline">
                          {patient.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {patient.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Email</p>
                        <a href={`mailto:${patient.email}`} className="font-medium text-primary hover:underline break-all">
                          {patient.email}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Procedure Details / Medical History */}
        <Card>
          <CardContent className="p-4 py-0 space-y-3">
            <SegmentedControl
              options={[
                { value: "procedure", label: "Procedure Details" },
                { value: "medical", label: "Medical History" }
              ]}
              value={activeInfoTab}
              onChange={setActiveInfoTab}
              className="w-full"
            />

            <div 
              key={activeInfoTab}
              className="animate-in fade-in slide-in-from-bottom-2 duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            >
              {activeInfoTab === "procedure" && (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Scissors className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Procedure Name</p>
                      <p className="font-medium text-foreground">Rotator Cuff Repair - Arthroscopic</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Date & Time</p>
                      <p className="font-medium text-foreground">November 15, 2025 at 09:00 AM</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium text-foreground">2 hours 15 minutes</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Stethoscope className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Instruments</p>
                      <p className="font-medium text-foreground">Arthroscope, suture anchors, graspers, shavers</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Surgeon Name</p>
                      <p className="font-medium text-foreground">Dr. Sarah Mitchell, MD</p>
                    </div>
                  </div>
                </div>
              )}

              {activeInfoTab === "medical" && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Clinical Notes:</p>
                  <ul className="space-y-2 text-sm text-foreground leading-relaxed list-disc list-inside ml-2">
                    <li>Previous rotator cuff injury (2022) - successfully treated with physical therapy</li>
                    <li>Type 2 Diabetes - well controlled with medication</li>
                    <li>No known drug allergies</li>
                    <li>Non-smoker, occasional alcohol use</li>
                    <li>Family history of osteoarthritis</li>
                    <li>Regular exercise routine prior to current injury</li>
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Treatment Plan CTA */}
        <TreatmentPlanDropdown
          patientName={`${patient.firstName} ${patient.lastName}`}
          patientId={patient.id}
          initialHappinessScore={patient.happinessScore}
        />
      </main>
    </div>
  )
}
