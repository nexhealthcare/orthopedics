"use client"
import { AppHeader } from "@/components/app-header"
import { EventCard } from "@/components/event-card"
import { mockEvents, mockPatients } from "@/lib/mock-data"
import { isToday } from "@/lib/date-utils"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { InfoIcon, TrendingUp, Clock, Smile, CheckCircle2, UserCheck, FileText, ClipboardList, FilePenLine } from 'lucide-react'
import { useState } from "react"

export default function TodayPage() {
  // Filter events for today only
  const todayEvents = mockEvents.filter((event) => {
    const eventDate = new Date(event.startTime)
    return isToday(eventDate) && event.status !== "Cancelled"
  })

  const [currentPage, setCurrentPage] = useState(0)
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set())

  const totalPatients = mockPatients.length
  const avgHappinessScore = (
    mockPatients.reduce((sum, p) => sum + (p.happinessScore || 0), 0) / totalPatients
  ).toFixed(1)
  const hoursSaved = 127 // Mock value for hours saved vs manual entry
  const completedProcedures = mockEvents.filter(e => e.status === "Completed").length

  const pendingTasks = [
    {
      id: 'task-1',
      title: 'Complete post-op check-in for Sarah Johnson',
      description: '6-month follow-up overdue by 2 days',
      link: '/patients/pt_101',
      icon: UserCheck
    },
    {
      id: 'task-2',
      title: 'Review AI summary for James Wilson',
      description: 'New transcription requires approval',
      link: '/event/evt_001',
      icon: FileText
    },
    {
      id: 'task-3',
      title: 'Assign treatment plan to Mike Davis',
      description: 'Post-operative plan not yet configured',
      link: '/patients/pt_110',
      icon: ClipboardList
    },
    {
      id: 'task-4',
      title: 'Update medical history for Emily Brown',
      description: 'Missing allergy information',
      link: '/patients/pt_103',
      icon: FilePenLine
    }
  ]

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev)
      if (newSet.has(taskId)) {
        newSet.delete(taskId)
      } else {
        newSet.add(taskId)
      }
      return newSet
    })
  }

  return (
    <div>
      <AppHeader title="Post-OP Care" />
      <main className="px-4 py-6 space-y-8 pr-0">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Today's Sessions</h2>
          {todayEvents.length === 0 ? (
            <Alert>
              <InfoIcon className="h-4 w-4" />
              <AlertDescription>No procedures scheduled today.</AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-0">
              <div className="relative -mx-4 px-4">
                <div 
                  className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {todayEvents.map((event) => (
                    <div key={event.id} className="snap-start flex-shrink-0 w-[calc(100%-2rem)]">
                      <EventCard event={event} patients={mockPatients} showDate={false} />
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Pagination dots */}
              {todayEvents.length > 1 && (
                <div className="flex justify-center gap-2 pt-2">
                  {todayEvents.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        const carousel = document.querySelector('.overflow-x-auto')
                        if (carousel) {
                          const cardWidth = carousel.scrollWidth / todayEvents.length
                          carousel.scrollTo({ left: cardWidth * index, behavior: 'smooth' })
                          setCurrentPage(index)
                        }
                      }}
                      className={`h-2 rounded-full transition-all ${
                        index === currentPage 
                          ? 'w-8 bg-primary' 
                          : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                      }`}
                      aria-label={`Go to page ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="space-y-4 pr-4">
          <h2 className="text-lg font-semibold">For You</h2>
          <div className="grid grid-cols-2 gap-3">
            {/* Average Happiness Score */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Smile className="h-4 w-4" />
                  <p className="text-xs font-medium">Avg Happiness</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-bold">{avgHappinessScore}</p>
                  <p className="text-xs text-muted-foreground">out of 10</p>
                </div>
              </CardContent>
            </Card>

            {/* Hours Saved */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <p className="text-xs font-medium">Time Saved</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-bold">{hoursSaved}h</p>
                  <p className="text-xs text-muted-foreground">vs manual entry</p>
                </div>
              </CardContent>
            </Card>

            {/* Total Patients */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <p className="text-xs font-medium">Active Patients</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-bold">{totalPatients}</p>
                  <p className="text-xs text-muted-foreground">in your care</p>
                </div>
              </CardContent>
            </Card>

            {/* Completed Procedures */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4" />
                  <p className="text-xs font-medium">Completed</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-bold">{completedProcedures}</p>
                  <p className="text-xs text-muted-foreground">procedures</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="space-y-4 pr-4">
          <h2 className="text-lg font-semibold">Pending Tasks</h2>
          <div className="space-y-2">
            {pendingTasks.map((task) => {
              const TaskIcon = task.icon
              return (
                <Card key={task.id} className={completedTasks.has(task.id) ? 'opacity-50' : ''}>
                  <CardContent className="p-4 py-0">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          toggleTask(task.id)
                        }}
                        className="flex-shrink-0 relative"
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          completedTasks.has(task.id)
                            ? 'bg-primary/10'
                            : 'bg-muted hover:bg-muted/80'
                        }`}>
                          <TaskIcon className={`h-5 w-5 ${
                            completedTasks.has(task.id) 
                              ? 'text-primary' 
                              : 'text-muted-foreground'
                          }`} />
                          {completedTasks.has(task.id) && (
                            <div className="absolute -top-0.5 -right-0.5 bg-primary rounded-full p-0.5">
                              <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                            </div>
                          )}
                        </div>
                      </button>

                      <a 
                        href={task.link}
                        className="flex-1 min-w-0 py-2"
                      >
                        <p className={`text-sm font-medium leading-tight ${
                          completedTasks.has(task.id) ? 'line-through' : ''
                        }`}>
                          {task.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {task.description}
                        </p>
                      </a>

                      <a
                        href={task.link}
                        className="flex-shrink-0 text-muted-foreground hover:text-primary transition-colors"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M7 17L17 7" />
                          <path d="M7 7h10v10" />
                        </svg>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}
