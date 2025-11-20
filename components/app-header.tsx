import type React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface AppHeaderProps {
  title: string
  action?: React.ReactNode
  backButton?: {
    href: string
    label?: string
  }
}

export function AppHeader({ title, action, backButton }: AppHeaderProps) {
  return (
    <header
      className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border"
      style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
    >
      <div className="flex items-center justify-between px-4 py-4 min-h-[64px]">
        <div className="flex items-center gap-3">
          {backButton && (
            <Link href={backButton.href}>
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">{backButton.label || "Back"}</span>
              </Button>
            </Link>
          )}
          <h2 className="font-semibold tracking-tight text-balance text-xl">{title}</h2>
        </div>
        {action && <div>{action}</div>}
      </div>
    </header>
  )
}
