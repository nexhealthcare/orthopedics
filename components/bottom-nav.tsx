"use client"

import { CalendarDays, Home, Users, UserCircle } from 'lucide-react'
import Link from "next/link"
import { usePathname } from 'next/navigation'
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Home", href: "/", icon: Home }, // Changed label from "Today" to "Home"
  { name: "Sessions", href: "/sessions", icon: CalendarDays },
  { name: "Follow-up", href: "/patients", icon: Users },
  { name: "Profile", href: "/profile", icon: UserCircle },
]

export function BottomNav() {
  const pathname = usePathname()

  const mainPages = ["/", "/sessions", "/patients", "/profile"]
  const isMainPage = mainPages.includes(pathname)

  if (!isMainPage) {
    return null
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center justify-around px-2 pt-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors min-w-[60px]",
                isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} aria-hidden="true" />
              <span className="text-xs font-medium">{item.name}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
