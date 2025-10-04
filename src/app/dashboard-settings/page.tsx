"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

interface CreatorProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  institution: string;
  department: string;
  title: string;
  bio: string;
  createdAt: string;
  lastActive: string;
  quizzesCreated: number;
}

interface DashboardSettings {
  theme: "light" | "dark" | "auto";
  primaryColor: string;
  accentColor: string;
  showWelcomeMessage: boolean;
  welcomeMessage: string;
  showInstitutionLogo: boolean;
  institutionLogoUrl: string;
  dashboardLayout: "grid" | "list" | "compact";
  showQuickStats: boolean;
  showRecentActivity: boolean;
  showUpcomingReminders: boolean;
  defaultQuizVisibility: "private" | "public" | "institution";
  emailNotifications: boolean;
  digestFrequency: "daily" | "weekly" | "monthly";
}

const defaultSettings: DashboardSettings = {
  theme: "light",
  primaryColor: "#3b82f6",
  accentColor: "#10b981",
  showWelcomeMessage: true,
  welcomeMessage: "Welcome back! Ready to create engaging assessments?",
  showInstitutionLogo: false,
  institutionLogoUrl: "",
  dashboardLayout: "grid",
  showQuickStats: true,
  showRecentActivity: true,
  showUpcomingReminders: true,
  defaultQuizVisibility: "private",
  emailNotifications: true,
  digestFrequency: "weekly"
};

const colorPresets = [
  { name: "Blue", value: "#3b82f6" },
  { name: "Green", value: "#10b981" },
  { name: "Purple", value: "#8b5cf6" },
  { name: "Orange", value: "#f59e0b" },
  { name: "Red", value: "#ef4444" },
  { name: "Teal", value: "#14b8a6" },
  { name: "Pink", value: "#ec4899" },
  { name: "Indigo", value: "#6366f1" }
];

export default function DashboardSettingsPage() {
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [settings, setSettings] = useState<DashboardSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  // Load current creator and settings
  useEffect(() => {
    const savedCreator = localStorage.getItem('zenith-current-creator');
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator);
        setCurrentCreator(creator);

        // Load dashboard settings for this creator
        const savedSettings = localStorage.getItem(`zenith-dashboard-settings-${creator.id}`);
        if (savedSettings) {
          setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
        }
      } catch (error) {
        console.error('Error loading creator or settings:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const updateSetting = <K extends keyof DashboardSettings>(key: K, value: DashboardSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (!currentCreator) return;

    // Save settings for this creator
    localStorage.setItem(`zenith-dashboard-settings-${currentCreator.id}`, JSON.stringify(settings));

    // Dispatch custom event to notify dashboard of changes
    window.dispatchEvent(new CustomEvent('zenith-dashboard-settings-updated', {
      detail: settings
    }));

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setSettings(defaultSettings);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Loading...</h1>
      </div>
    );
  }

  // Not logged in
  if (!currentCreator) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-blue-600 text-2xl">👨‍🏫</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Creator Login Required</h1>
        <p className="text-gray-600">
          You need to be logged in as a creator to customize your dashboard.
        </p>
        <Link href="/creator-login">
          <Button size="lg" className="px-8">
            Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Customization</h1>
          <p className="text-gray-600 mt-2">Personalize your creator dashboard experience</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset}>
            Reset to Default
          </Button>
          <Button onClick={handleSave}>
            {saved ? "✓ Saved!" : "Save Changes"}
          </Button>
        </div>
      </div>

      {saved && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">
            ✓ Dashboard settings saved! Changes will appear when you visit your dashboard.
          </p>
        </div>
      )}

      <Tabs defaultValue="appearance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="layout">Layout</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme & Colors</CardTitle>
              <CardDescription>
                Customize the appearance of your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Theme Preference</Label>
                <Select value={settings.theme} onValueChange={(value: "light" | "dark" | "auto") => updateSetting('theme', value)}>
                  <SelectTrigger className="mt-1 w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="auto">Auto (System)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Primary Color</Label>
                <div className="flex flex-wrap gap-3 mt-2">
                  {colorPresets.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => updateSetting('primaryColor', color.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        settings.primaryColor === color.value
                          ? 'border-gray-900 scale-110'
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
                <Input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => updateSetting('primaryColor', e.target.value)}
                  className="mt-2 w-20 h-10"
                />
              </div>

              <div>
                <Label>Accent Color</Label>
                <div className="flex flex-wrap gap-3 mt-2">
                  {colorPresets.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => updateSetting('accentColor', color.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        settings.accentColor === color.value
                          ? 'border-gray-900 scale-110'
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
                <Input
                  type="color"
                  value={settings.accentColor}
                  onChange={(e) => updateSetting('accentColor', e.target.value)}
                  className="mt-2 w-20 h-10"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="layout" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dashboard Layout</CardTitle>
              <CardDescription>
                Choose how your dashboard content is organized
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Layout Style</Label>
                <Select value={settings.dashboardLayout} onValueChange={(value: "grid" | "list" | "compact") => updateSetting('dashboardLayout', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grid">Grid Layout (Cards)</SelectItem>
                    <SelectItem value="list">List Layout (Rows)</SelectItem>
                    <SelectItem value="compact">Compact Layout</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Dashboard Widgets</h4>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Quick Statistics</Label>
                    <p className="text-sm text-gray-500">Show quiz count, responses, etc.</p>
                  </div>
                  <Switch
                    checked={settings.showQuickStats}
                    onCheckedChange={(checked: boolean) => updateSetting('showQuickStats', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Recent Activity</Label>
                    <p className="text-sm text-gray-500">Show recent quiz submissions</p>
                  </div>
                  <Switch
                    checked={settings.showRecentActivity}
                    onCheckedChange={(checked: boolean) => updateSetting('showRecentActivity', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Upcoming Reminders</Label>
                    <p className="text-sm text-gray-500">Show quiz deadlines and tasks</p>
                  </div>
                  <Switch
                    checked={settings.showUpcomingReminders}
                    onCheckedChange={(checked: boolean) => updateSetting('showUpcomingReminders', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branding" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal & Institution Branding</CardTitle>
              <CardDescription>
                Add your personal touch and institution branding
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Show Welcome Message</Label>
                  <p className="text-sm text-gray-500">Display a custom welcome message</p>
                </div>
                <Switch
                  checked={settings.showWelcomeMessage}
                  onCheckedChange={(checked: boolean) => updateSetting('showWelcomeMessage', checked)}
                />
              </div>

              {settings.showWelcomeMessage && (
                <div>
                  <Label htmlFor="welcome-message">Welcome Message</Label>
                  <Textarea
                    id="welcome-message"
                    value={settings.welcomeMessage}
                    onChange={(e) => updateSetting('welcomeMessage', e.target.value)}
                    placeholder="Enter your personal welcome message..."
                    className="mt-1"
                  />
                </div>
              )}

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Show Institution Logo</Label>
                  <p className="text-sm text-gray-500">Display your institution's logo</p>
                </div>
                <Switch
                  checked={settings.showInstitutionLogo}
                  onCheckedChange={(checked: boolean) => updateSetting('showInstitutionLogo', checked)}
                />
              </div>

              {settings.showInstitutionLogo && (
                <div>
                  <Label htmlFor="logo-url">Institution Logo URL</Label>
                  <Input
                    id="logo-url"
                    value={settings.institutionLogoUrl}
                    onChange={(e) => updateSetting('institutionLogoUrl', e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended size: 200x60px or similar aspect ratio
                  </p>
                </div>
              )}

              <Separator />

              <div>
                <Label>Default Quiz Visibility</Label>
                <Select value={settings.defaultQuizVisibility} onValueChange={(value: "private" | "public" | "institution") => updateSetting('defaultQuizVisibility', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private (Only You)</SelectItem>
                    <SelectItem value="institution">Institution Only</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Configure how and when you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-gray-500">Receive notifications via email</p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked: boolean) => updateSetting('emailNotifications', checked)}
                />
              </div>

              {settings.emailNotifications && (
                <div>
                  <Label>Digest Frequency</Label>
                  <Select value={settings.digestFrequency} onValueChange={(value: "daily" | "weekly" | "monthly") => updateSetting('digestFrequency', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily Digest</SelectItem>
                      <SelectItem value="weekly">Weekly Digest</SelectItem>
                      <SelectItem value="monthly">Monthly Digest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">📧 What You'll Receive</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Quiz completion notifications</li>
                  <li>• Student performance summaries</li>
                  <li>• Weekly activity digest</li>
                  <li>• Important platform updates</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Back to Dashboard */}
      <div className="text-center">
        <Link href="/dashboard">
          <Button variant="outline">
            ← Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
