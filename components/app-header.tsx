import type React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Phone, MessageSquare, ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface AppHeaderProps {
  title: string
  action?: React.ReactNode
  backButton?: {
    href: string
    label?: string
  }
  showFollowUp?: boolean
}

export function AppHeader({ title, action, backButton, showFollowUp = false }: AppHeaderProps) {
  return (
    <header
      className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border"
      style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
    >
      <div className="flex items-center justify-between px-4 py-4 min-h-[64px]">
        <div className="flex items-center gap-3">
          {!backButton && (
            <img 
              src="/images/design-mode/image.png"
              alt="Post-OP Care Logo"
              className="h-8 w-8 flex-shrink-0"
            />
          )}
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
        
        <div className="flex items-center gap-2">
          {action && <div>{action}</div>}
          
          {showFollowUp && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="default" size="sm" className="gap-2">
                  Follow up
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem className="cursor-pointer gap-2">
                  <Phone className="h-4 w-4" />
                  Call
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer gap-2">
                  <MessageSquare className="h-4 w-4" />
                  SMS
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
