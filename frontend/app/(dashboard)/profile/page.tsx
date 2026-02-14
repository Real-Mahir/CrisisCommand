"use client";

import { useState } from "react";
import {
  User,
  Shield,
  Bell,
  Moon,
  Sun,
  Monitor,
  Save,
  LogOut,
  Mail,
  Phone,
  Building,
  Clock,
  Key,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ThemeOption = "dark" | "light" | "system";

export default function ProfilePage() {
  const [theme, setTheme] = useState<ThemeOption>("dark");
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState({
    criticalAlerts: true,
    highPriorityAlerts: true,
    systemUpdates: false,
    dailyDigest: true,
    emailNotifications: true,
    soundAlerts: true,
  });

  const user = {
    name: "Sarah Mitchell",
    email: "s.mitchell@crisiscommand.gov",
    phone: "+1 (555) 123-4567",
    role: "Senior Operator",
    department: "Emergency Operations Center",
    employeeId: "EMP-4521",
    shift: "Day Shift A",
    clearanceLevel: "Level 3",
    lastLogin: "Jan 31, 2026 at 08:15 AM",
  };

  return (
    <div className="h-full overflow-y-auto bg-background p-6">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-foreground">
            Profile & Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your account and preferences
          </p>
        </div>

        {/* Profile Card */}
        <div className="mb-6 rounded-lg border border-border bg-card p-6">
          <div className="flex items-start gap-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyan/20">
              <User className="h-10 w-10 text-cyan" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-foreground">
                  {user.name}
                </h2>
                <span className="rounded-full bg-cyan/20 px-3 py-1 text-xs font-medium text-cyan">
                  {user.role}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  {user.email}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  {user.phone}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building className="h-4 w-4" />
                  {user.department}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {user.shift}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80"
            >
              Edit Profile
            </button>
          </div>

          {/* Role Info */}
          <div className="mt-6 grid grid-cols-4 gap-4 border-t border-border pt-6">
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">Employee ID</p>
              <p className="font-mono text-sm text-foreground">
                {user.employeeId}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">Clearance Level</p>
              <p className="text-sm font-medium text-cyan">
                {user.clearanceLevel}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">Status</p>
              <p className="text-sm font-medium text-success">Active</p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">Last Login</p>
              <p className="text-sm text-foreground">{user.lastLogin}</p>
            </div>
          </div>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-2 gap-6">
          {/* Theme Settings */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Moon className="h-5 w-5 text-cyan" />
              <h3 className="font-semibold text-foreground">Appearance</h3>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Choose your preferred theme
            </p>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors",
                  theme === "dark"
                    ? "border-cyan bg-cyan/10"
                    : "border-border hover:bg-secondary/50"
                )}
              >
                <Moon className="h-5 w-5" />
                <span className="text-xs">Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors",
                  theme === "light"
                    ? "border-cyan bg-cyan/10"
                    : "border-border hover:bg-secondary/50"
                )}
              >
                <Sun className="h-5 w-5" />
                <span className="text-xs">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("system")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors",
                  theme === "system"
                    ? "border-cyan bg-cyan/10"
                    : "border-border hover:bg-secondary/50"
                )}
              >
                <Monitor className="h-5 w-5" />
                <span className="text-xs">System</span>
              </button>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-cyan" />
              <h3 className="font-semibold text-foreground">Notifications</h3>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Configure alert preferences
            </p>
            <div className="space-y-3">
              {Object.entries(notifications).map(([key, value]) => (
                <label
                  key={key}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-foreground">
                    {key
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (str) => str.toUpperCase())}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications({ ...notifications, [key]: !value })
                    }
                    className={cn(
                      "relative h-6 w-11 rounded-full transition-colors",
                      value ? "bg-cyan" : "bg-secondary"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-1 h-4 w-4 rounded-full bg-foreground transition-transform",
                        value ? "left-6" : "left-1"
                      )}
                    />
                  </button>
                </label>
              ))}
            </div>
          </div>

          {/* Security Settings */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-cyan" />
              <h3 className="font-semibold text-foreground">Security</h3>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Manage your security settings
            </p>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">
                  Current Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    className="w-full rounded-lg border border-border bg-input py-2 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-cyan focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">
                  New Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="w-full rounded-lg border border-border bg-input py-2 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-cyan focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="button"
                className="w-full rounded-lg border border-border bg-secondary py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80"
              >
                Update Password
              </button>
            </div>
          </div>

          {/* Session Info */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-cyan" />
              <h3 className="font-semibold text-foreground">Session</h3>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Current session information
            </p>
            <div className="space-y-3">
              <div className="rounded-lg bg-secondary/50 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Current Device
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Windows 11 • Chrome 120
                    </p>
                  </div>
                  <span className="rounded-full bg-success/20 px-2 py-0.5 text-xs text-success">
                    Active
                  </span>
                </div>
              </div>
              <div className="rounded-lg bg-secondary/50 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Session Started
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Jan 31, 2026 at 08:15 AM
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">4h 32m</span>
                </div>
              </div>
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-critical/30 bg-critical/10 py-2 text-sm font-medium text-critical transition-colors hover:bg-critical/20"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-cyan px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-cyan/90"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
