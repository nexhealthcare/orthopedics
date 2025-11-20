"use client"

import { useState } from "react"
import { AppHeader } from "@/components/app-header"
import { mockUser } from "@/lib/mock-data"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Mail, Clock, Bell, Palette, Lock, Info, LogOut, ChevronRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ProfilePage() {
  const [user, setUser] = useState(mockUser)
  const [showEmailDialog, setShowEmailDialog] = useState(false)
  const [showPasswordDialog, setShowPasswordDialog] = useState(false)
  const [newEmail, setNewEmail] = useState(user.email)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const { toast } = useToast()

  const handleEmailChange = () => {
    if (!newEmail || newEmail === user.email) {
      toast({
        title: "No Changes",
        description: "Please enter a different email address.",
        variant: "destructive",
      })
      return
    }

    console.log("[v0] Email change requested:", user.email, "→", newEmail)
    setUser({ ...user, email: newEmail })
    setShowEmailDialog(false)
    toast({
      title: "Email Updated",
      description: "Your email address has been changed successfully.",
    })
  }

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: "Missing Information",
        description: "Please fill in all password fields.",
        variant: "destructive",
      })
      return
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords Don't Match",
        description: "New password and confirmation must match.",
        variant: "destructive",
      })
      return
    }

    if (newPassword.length < 8) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 8 characters long.",
        variant: "destructive",
      })
      return
    }

    console.log("[v0] Password change requested for user:", user.email)
    setShowPasswordDialog(false)
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    toast({
      title: "Password Updated",
      description: "Your password has been changed successfully.",
    })
  }

  const handleLogout = () => {
    console.log("[v0] User logout:", user.email)
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully.",
    })
  }

  const updatePreference = (key: keyof typeof user.preferences, value: any) => {
    setUser({
      ...user,
      preferences: { ...user.preferences, [key]: value },
    })
    toast({
      title: "Preference Updated",
      description: `${key} has been updated.`,
    })
  }

  const passwordStrength = (password: string) => {
    if (password.length === 0) return 0
    if (password.length < 6) return 33
    if (password.length < 10) return 66
    return 100
  }

  const strength = passwordStrength(newPassword)
  const strengthColor = strength < 50 ? "bg-destructive" : strength < 80 ? "bg-yellow-500" : "bg-green-500"
  const strengthLabel = strength < 50 ? "Weak" : strength < 80 ? "Medium" : "Strong"

  return (
    <div>
      <AppHeader title="Profile" />

      <main className="px-4 py-6 space-y-6">
        {/* Profile Section */}
        <section>
          <h2 className="text-lg font-semibold mb-3 text-foreground">My Profile</h2>
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium text-foreground">{user.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Role</p>
                  <p className="font-medium text-foreground">{user.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{user.email}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setShowEmailDialog(true)} className="text-primary">
                  Change
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Preferences Section */}
        <section>
          <h2 className="text-lg font-semibold mb-3 text-foreground">Preferences</h2>
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-foreground">Time Format</p>
                    <p className="text-sm text-muted-foreground">12-hour or 24-hour</p>
                  </div>
                </div>
                <Select
                  value={user.preferences.timeFormat}
                  onValueChange={(value: "12h" | "24h") => updatePreference("timeFormat", value)}
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12h">12-hour</SelectItem>
                    <SelectItem value="24h">24-hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <Bell className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-foreground">Notifications</p>
                    <p className="text-sm text-muted-foreground">Push notifications</p>
                  </div>
                </div>
                <Switch
                  checked={user.preferences.notifications}
                  onCheckedChange={(checked) => updatePreference("notifications", checked)}
                  aria-label="Toggle notifications"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <Palette className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-foreground">Theme</p>
                    <p className="text-sm text-muted-foreground">System, light, or dark</p>
                  </div>
                </div>
                <Select
                  value={user.preferences.theme}
                  onValueChange={(value: "system" | "light" | "dark") => updatePreference("theme", value)}
                >
                  <SelectTrigger className="w-[110px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Security Section */}
        <section>
          <h2 className="text-lg font-semibold mb-3 text-foreground">Security</h2>
          <Card>
            <CardContent className="p-4">
              <button
                onClick={() => setShowPasswordDialog(true)}
                className="flex items-center justify-between w-full hover:bg-accent rounded-lg p-2 -m-2 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                  <div className="text-left">
                    <p className="font-medium text-foreground">Change Password</p>
                    <p className="text-sm text-muted-foreground">Update your password</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </button>
            </CardContent>
          </Card>
        </section>

        {/* App Settings Section */}
        <section>
          <h2 className="text-lg font-semibold mb-3 text-foreground">App Settings</h2>
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                <Info className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted-foreground">Version</p>
                  <p className="font-medium text-foreground">1.0.0</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button variant="link" className="h-auto p-0 text-primary">
                  Privacy Policy
                </Button>
                <span className="text-muted-foreground">·</span>
                <Button variant="link" className="h-auto p-0 text-primary">
                  Terms of Service
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Logout Button */}
        <Button variant="destructive" className="w-full" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Log Out
        </Button>
      </main>

      {/* Change Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Email Address</DialogTitle>
            <DialogDescription>Enter your new email address below.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="new-email">New Email</Label>
            <Input
              id="new-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEmailDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleEmailChange}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>Enter your current password and choose a new one.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-2"
              />
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Password strength:</span>
                    <span
                      className={
                        strength < 50 ? "text-destructive" : strength < 80 ? "text-yellow-500" : "text-green-500"
                      }
                    >
                      {strengthLabel}
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full transition-all ${strengthColor}`} style={{ width: `${strength}%` }} />
                  </div>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handlePasswordChange}>Change Password</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
