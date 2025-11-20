import { AppHeader } from "@/components/app-header"
import { EventCard } from "@/components/event-card"
import { fetchEvents, fetchPatients } from "@/lib/database-service"
import { isToday } from "@/lib/date-utils"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import { InfoIcon, TrendingUp, Clock, Smile, CheckCircle2 } from 'lucide-react'

export default async function TodayPage() {
  const events = await fetchEvents(true)
  const patients = await fetchPatients(true)
  
  // Filter events for today only
  const todayEvents = events.filter((event) => {
    const eventDate = new Date(event.startTime)
    return isToday(eventDate) && event.status !== "Cancelled"
  })

  const totalPatients = patients.length
  const avgHappinessScore = patients.length > 0
    ? (patients.reduce((sum, p) => sum + (p.happinessScore || 0), 0) / totalPatients).toFixed(1)
    : "0.0"
  const hoursSaved = 127 // Mock value for hours saved vs manual entry
  const completedProcedures = events.filter(e => e.status === "Completed").length

  const pendingTasks = [
    {
      id: 'task-1',
      title: 'Complete post-op check-in for Sarah Johnson',
      description: '6-month follow-up overdue by 2 days',
      link: '/patients/pt_101'
    },
    {
      id: 'task-2',
      title: 'Review AI summary for James Wilson',
      description: 'New transcription requires approval',
      link: '/event/evt_001'
    },
    {
      id: 'task-3',
      title: 'Assign treatment plan to Mike Davis',
      description: 'Post-operative plan not yet configured',
      link: '/patients/pt_110'
    },
    {
      id: 'task-4',
      title: 'Update medical history for Emily Brown',
      description: 'Missing allergy information',
      link: '/patients/pt_103'
    }
  ]

  return (
    <div>
      <AppHeader title="Post-OP Care" />
      <main className="px-4 py-6 space-y-8">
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
                      <EventCard event={event} patients={patients} showDate={false} />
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
                        }
                      }}
                      className={`h-2 rounded-full transition-all ${
                        index === 0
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

        <section className="space-y-4">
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

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Pending Tasks</h2>
          <div className="space-y-2">
            {pendingTasks.map((task) => (
              <Card key={task.id}>
                <CardContent className="p-4 py-0">
                  <div className="flex items-center gap-3">
                    {/* Checkbox */}
                    <button
                      className="flex-shrink-0"
                    >
                      <div className="w-5 h-5 rounded border-2 flex items-center justify-center transition-colors border-muted-foreground/30 hover:border-primary">
                      </div>
                    </button>

                    {/* Title and Description */}
                    <a 
                      href={task.link}
                      className="flex-1 min-w-0 py-2"
                    >
                      <p className="text-sm font-medium leading-tight">
                        {task.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {task.description}
                      </p>
                    </a>

                    {/* Redirect Icon */}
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
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
