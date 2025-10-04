"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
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

interface Notification {
  id: string;
  type: "quiz_completion" | "performance_alert" | "system_update" | "collaboration" | "reminder";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: "low" | "medium" | "high";
  relatedQuiz?: string;
  studentName?: string;
  actionUrl?: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  quizCompletions: boolean;
  performanceAlerts: boolean;
  weeklyDigest: boolean;
  collaborationUpdates: boolean;
  systemUpdates: boolean;
  digestFrequency: "daily" | "weekly" | "monthly";
  alertThreshold: number;
}

// Sample notifications
const sampleNotifications: Notification[] = [
  {
    id: "1",
    type: "quiz_completion",
    title: "New Quiz Submission",
    message: "Sarah Johnson completed 'Introduction to Psychology' with a score of 92%",
    timestamp: "2024-01-20T14:30:00Z",
    isRead: false,
    priority: "medium",
    relatedQuiz: "Introduction to Psychology",
    studentName: "Sarah Johnson"
  },
  {
    id: "2",
    type: "performance_alert",
    title: "Low Performance Alert",
    message: "3 students scored below 60% on 'Basic Math Skills' quiz",
    timestamp: "2024-01-20T13:45:00Z",
    isRead: false,
    priority: "high",
    relatedQuiz: "Basic Math Skills"
  },
  {
    id: "3",
    type: "collaboration",
    title: "Quiz Shared With You",
    message: "Dr. Michael Chen shared 'Advanced Statistics' quiz from Stanford University",
    timestamp: "2024-01-20T12:15:00Z",
    isRead: true,
    priority: "medium",
    actionUrl: "/quiz-library"
  },
  {
    id: "4",
    type: "system_update",
    title: "New Feature Available",
    message: "Dashboard customization is now available! Personalize your creator experience.",
    timestamp: "2024-01-20T10:00:00Z",
    isRead: true,
    priority: "low",
    actionUrl: "/dashboard-settings"
  },
  {
    id: "5",
    type: "quiz_completion",
    title: "Multiple Quiz Submissions",
    message: "5 students completed 'English Grammar Basics' - average score: 78%",
    timestamp: "2024-01-19T16:20:00Z",
    isRead: true,
    priority: "medium",
    relatedQuiz: "English Grammar Basics"
  },
  {
    id: "6",
    type: "reminder",
    title: "Weekly Performance Summary",
    message: "Your weekly quiz performance summary is ready for review",
    timestamp: "2024-01-19T09:00:00Z",
    isRead: true,
    priority: "low",
    actionUrl: "/analytics"
  }
];

const defaultSettings: NotificationSettings = {
  emailNotifications: true,
  quizCompletions: true,
  performanceAlerts: true,
  weeklyDigest: true,
  collaborationUpdates: true,
  systemUpdates: false,
  digestFrequency: "weekly",
  alertThreshold: 60
};

export default function NotificationsPage() {
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>(sampleNotifications);
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [filter, setFilter] = useState<"all" | "unread" | "quiz_completion" | "performance_alert" | "collaboration">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Load current creator and settings
  useEffect(() => {
    const savedCreator = localStorage.getItem('zenith-current-creator');
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator);
        setCurrentCreator(creator);

        // Load notification settings
        const savedSettings = localStorage.getItem(`zenith-notification-settings-${creator.id}`);
        if (savedSettings) {
          setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
        }

        // Load notifications
        const savedNotifications = localStorage.getItem(`zenith-notifications-${creator.id}`);
        if (savedNotifications) {
          setNotifications(JSON.parse(savedNotifications));
        }
      } catch (error) {
        console.error('Error loading creator or settings:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const markAsRead = (notificationId: string) => {
    const updatedNotifications = notifications.map(notification =>
      notification.id === notificationId
        ? { ...notification, isRead: true }
        : notification
    );
    setNotifications(updatedNotifications);

    if (currentCreator) {
      localStorage.setItem(`zenith-notifications-${currentCreator.id}`, JSON.stringify(updatedNotifications));
    }
  };

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(notification => ({ ...notification, isRead: true }));
    setNotifications(updatedNotifications);

    if (currentCreator) {
      localStorage.setItem(`zenith-notifications-${currentCreator.id}`, JSON.stringify(updatedNotifications));
    }
  };

  const deleteNotification = (notificationId: string) => {
    const updatedNotifications = notifications.filter(notification => notification.id !== notificationId);
    setNotifications(updatedNotifications);

    if (currentCreator) {
      localStorage.setItem(`zenith-notifications-${currentCreator.id}`, JSON.stringify(updatedNotifications));
    }
  };

  const updateSetting = <K extends keyof NotificationSettings>(key: K, value: NotificationSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = () => {
    if (!currentCreator) return;

    localStorage.setItem(`zenith-notification-settings-${currentCreator.id}`, JSON.stringify(settings));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.isRead;
    return notification.type === filter;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInHours < 48) return "Yesterday";
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "quiz_completion": return "📝";
      case "performance_alert": return "⚠️";
      case "collaboration": return "🤝";
      case "system_update": return "🔔";
      case "reminder": return "⏰";
      default: return "📄";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "border-red-200 bg-red-50";
      case "medium": return "border-yellow-200 bg-yellow-50";
      case "low": return "border-blue-200 bg-blue-50";
      default: return "border-gray-200 bg-gray-50";
    }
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
          You need to be logged in as a creator to view notifications.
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
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600 mt-2">
            Stay updated on quiz activity and platform updates
            {unreadCount > 0 && (
              <Badge className="ml-2 bg-red-500">{unreadCount} unread</Badge>
            )}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            Mark All as Read
          </Button>
        )}
      </div>

      <Tabs defaultValue="notifications" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="settings">Email Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-3">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  All ({notifications.length})
                </Button>
                <Button
                  variant={filter === "unread" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("unread")}
                >
                  Unread ({unreadCount})
                </Button>
                <Button
                  variant={filter === "quiz_completion" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("quiz_completion")}
                >
                  Quiz Completions
                </Button>
                <Button
                  variant={filter === "performance_alert" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("performance_alert")}
                >
                  Performance Alerts
                </Button>
                <Button
                  variant={filter === "collaboration" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("collaboration")}
                >
                  Collaboration
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications List */}
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  !notification.isRead ? "border-blue-200 bg-blue-50" : ""
                } ${getPriorityColor(notification.priority)}`}
                onClick={() => markAsRead(notification.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-2xl">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`font-medium ${!notification.isRead ? "font-semibold" : ""}`}>
                            {notification.title}
                          </h3>
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {notification.type.replace("_", " ")}
                          </Badge>
                          {notification.priority === "high" && (
                            <Badge className="bg-red-500 text-xs">
                              High Priority
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>{formatTimestamp(notification.timestamp)}</span>
                          {notification.relatedQuiz && (
                            <span>Quiz: {notification.relatedQuiz}</span>
                          )}
                          {notification.studentName && (
                            <span>Student: {notification.studentName}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {notification.actionUrl && (
                        <Link href={notification.actionUrl}>
                          <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
                            View
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                      >
                        ✕
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredNotifications.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-gray-400 text-2xl">📭</span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                  <p className="text-gray-600">
                    {filter === "all"
                      ? "You're all caught up! No notifications to show."
                      : `No ${filter.replace("_", " ")} notifications to show.`
                    }
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          {settingsSaved && (
            <Alert className="border-green-200 bg-green-50">
              <AlertDescription className="text-green-800">
                ✓ Notification settings saved successfully!
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Email Notification Preferences</CardTitle>
              <CardDescription>
                Configure when and how you receive email notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">Email Notifications</Label>
                  <p className="text-sm text-gray-500">Receive notifications via email</p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked: boolean) => updateSetting('emailNotifications', checked)}
                />
              </div>

              {settings.emailNotifications && (
                <>
                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium">Notification Types</h4>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Quiz Completions</Label>
                        <p className="text-sm text-gray-500">When students complete your quizzes</p>
                      </div>
                      <Switch
                        checked={settings.quizCompletions}
                        onCheckedChange={(checked: boolean) => updateSetting('quizCompletions', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Performance Alerts</Label>
                        <p className="text-sm text-gray-500">When students score below threshold</p>
                      </div>
                      <Switch
                        checked={settings.performanceAlerts}
                        onCheckedChange={(checked: boolean) => updateSetting('performanceAlerts', checked)}
                      />
                    </div>

                    {settings.performanceAlerts && (
                      <div>
                        <Label>Alert Threshold (%)</Label>
                        <Select
                          value={settings.alertThreshold.toString()}
                          onValueChange={(value) => updateSetting('alertThreshold', parseInt(value))}
                        >
                          <SelectTrigger className="mt-1 w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="50">50%</SelectItem>
                            <SelectItem value="60">60%</SelectItem>
                            <SelectItem value="70">70%</SelectItem>
                            <SelectItem value="80">80%</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Weekly Digest</Label>
                        <p className="text-sm text-gray-500">Summary of weekly activity</p>
                      </div>
                      <Switch
                        checked={settings.weeklyDigest}
                        onCheckedChange={(checked) => updateSetting('weeklyDigest', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Collaboration Updates</Label>
                        <p className="text-sm text-gray-500">When colleagues share quizzes with you</p>
                      </div>
                      <Switch
                        checked={settings.collaborationUpdates}
                        onCheckedChange={(checked: boolean) => updateSetting('collaborationUpdates', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>System Updates</Label>
                        <p className="text-sm text-gray-500">Platform updates and new features</p>
                      </div>
                      <Switch
                        checked={settings.systemUpdates}
                        onCheckedChange={(checked) => updateSetting('systemUpdates', checked)}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <Label>Digest Frequency</Label>
                    <Select
                      value={settings.digestFrequency}
                      onValueChange={(value: "daily" | "weekly" | "monthly") => updateSetting('digestFrequency', value)}
                    >
                      <SelectTrigger className="mt-1 w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="pt-4">
                <Button onClick={saveSettings}>
                  Save Email Preferences
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Sample Email Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Email Preview</CardTitle>
              <CardDescription>
                Here's what your notification emails will look like
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="text-sm space-y-2">
                  <div className="font-medium">From: Zenith Assessment Platform</div>
                  <div className="font-medium">To: {currentCreator.email}</div>
                  <div className="font-medium">Subject: Quiz Activity Summary - Introduction to Psychology</div>
                  <hr className="my-3" />
                  <div className="space-y-2">
                    <p>Hello {currentCreator.name},</p>
                    <p>Here's your recent quiz activity for "Introduction to Psychology":</p>
                    <ul className="ml-4 space-y-1">
                      <li>• 3 students completed the quiz today</li>
                      <li>• Average score: 84%</li>
                      <li>• 1 student scored below your 60% alert threshold</li>
                    </ul>
                    <p>Best regards,<br />The Zenith Team</p>
                  </div>
                </div>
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
