"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  const [educatorName, setEducatorName] = useState("Prof. Sarah Johnson");
  const [studentName, setStudentName] = useState("Alex Smith");
  const [saved, setSaved] = useState(false);

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedEducatorName = localStorage.getItem('zenith-educator-name');
    const savedStudentName = localStorage.getItem('zenith-student-name');

    if (savedEducatorName) setEducatorName(savedEducatorName);
    if (savedStudentName) setStudentName(savedStudentName);
  }, []);

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('zenith-educator-name', educatorName);
    localStorage.setItem('zenith-student-name', studentName);

    // Show saved confirmation
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);

    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('zenith-settings-updated', {
      detail: { educatorName, studentName }
    }));
  };

  const handleReset = () => {
    setEducatorName("Prof. Sarah Johnson");
    setStudentName("Alex Smith");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-2">Customize your Zenith experience</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Names</CardTitle>
              <CardDescription>
                Customize the names shown throughout the platform for both educator and student modes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="educator-name">Educator/Creator Name</Label>
                  <Input
                    id="educator-name"
                    value={educatorName}
                    onChange={(e) => setEducatorName(e.target.value)}
                    placeholder="e.g., Dr. Jane Smith, Prof. Johnson, etc."
                  />
                  <p className="text-xs text-gray-500">
                    This name appears when you're in Creator mode
                  </p>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="student-name">Student/Learner Name</Label>
                  <Input
                    id="student-name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g., John Doe, Sarah Wilson, etc."
                  />
                  <p className="text-xs text-gray-500">
                    This name appears when you're in Taker mode
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Preview</h4>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Creator Mode:</Badge>
                    <Badge variant="secondary">{educatorName}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Taker Mode:</Badge>
                    <Badge variant="secondary">{studentName}</Badge>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={handleSave} className="px-6">
                  {saved ? "✓ Saved!" : "Save Changes"}
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  Reset to Default
                </Button>
              </div>

              {saved && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    ✓ Settings saved! The changes will appear throughout the platform immediately.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Name Suggestions</CardTitle>
              <CardDescription>
                Click any suggestion to use it instantly
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Educator Names:</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Dr. Maria Rodriguez", "Prof. David Chen", "Dr. Sarah Wilson",
                      "Prof. Michael Brown", "Dr. Emily Davis", "Prof. James Taylor"
                    ].map((name) => (
                      <Button
                        key={name}
                        variant="outline"
                        size="sm"
                        onClick={() => setEducatorName(name)}
                        className="text-xs"
                      >
                        {name}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Student Names:</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Jordan Smith", "Casey Johnson", "Taylor Brown",
                      "Morgan Davis", "Riley Wilson", "Jamie Lee"
                    ].map((name) => (
                      <Button
                        key={name}
                        variant="outline"
                        size="sm"
                        onClick={() => setStudentName(name)}
                        className="text-xs"
                      >
                        {name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Preferences</CardTitle>
              <CardDescription>
                Customize how Zenith works for you
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">🚧 Coming Soon</h4>
                <p className="text-sm text-blue-700">
                  Additional preference options like default quiz settings, notification preferences,
                  and theme customization will be available in future updates.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>About Zenith</CardTitle>
              <CardDescription>
                Information about this assessment platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Platform Info</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Version:</span>
                      <span className="font-medium">1.0.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Built with:</span>
                      <span className="font-medium">Next.js + TypeScript</span>
                    </div>
                    <div className="flex justify-between">
                      <span>UI Components:</span>
                      <span className="font-medium">shadcn/ui</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Accessibility:</span>
                      <span className="font-medium">WCAG 2.1 AA</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Features</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Multiple question types</li>
                    <li>• Auto-save functionality</li>
                    <li>• Real-time analytics</li>
                    <li>• Mobile-responsive design</li>
                    <li>• Instant scoring and feedback</li>
                    <li>• Progress tracking</li>
                  </ul>
                </div>
              </div>

              <Separator />

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Zenith - The most intuitive online assessment platform
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
