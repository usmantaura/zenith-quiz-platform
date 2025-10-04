"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

interface CreatorProfile {
  id: string;
  name: string;
  email: string;
  institution: string;
  department: string;
  title: string;
  bio: string;
  createdAt: string;
  lastActive: string;
  quizzesCreated: number;
}

export default function CreatorProfilePage() {
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    institution: "",
    department: "",
    title: "",
    bio: ""
  });
  const [isLoading, setIsLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  // Load current creator
  useEffect(() => {
    const savedCreator = localStorage.getItem('zenith-current-creator');
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator);
        setCurrentCreator(creator);
        setFormData({
          name: creator.name,
          email: creator.email,
          institution: creator.institution,
          department: creator.department,
          title: creator.title,
          bio: creator.bio
        });
      } catch (error) {
        console.error('Error loading current creator:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const handleSave = () => {
    if (!currentCreator) return;

    // Update creator profile
    const updatedCreator = {
      ...currentCreator,
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      institution: formData.institution.trim(),
      department: formData.department.trim(),
      title: formData.title,
      bio: formData.bio.trim(),
      lastActive: new Date().toISOString()
    };

    // Update in the creators list
    const creators = JSON.parse(localStorage.getItem('zenith-creators') || '[]');
    const updatedCreators = creators.map((creator: CreatorProfile) =>
      creator.id === currentCreator.id ? updatedCreator : creator
    );
    localStorage.setItem('zenith-creators', JSON.stringify(updatedCreators));

    // Update current creator
    localStorage.setItem('zenith-current-creator', JSON.stringify(updatedCreator));
    setCurrentCreator(updatedCreator);

    // Notify other components
    window.dispatchEvent(new Event('zenith-creator-updated'));

    setIsEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCancel = () => {
    if (currentCreator) {
      setFormData({
        name: currentCreator.name,
        email: currentCreator.email,
        institution: currentCreator.institution,
        department: currentCreator.department,
        title: currentCreator.title,
        bio: currentCreator.bio
      });
    }
    setIsEditing(false);
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
          You need to be logged in as a creator to view your profile.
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
          <h1 className="text-3xl font-bold text-gray-900">Creator Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account information and preferences</p>
        </div>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            Edit Profile
          </Button>
        )}
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile Information</TabsTrigger>
          <TabsTrigger value="stats">Account Statistics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>
                {isEditing ? "Update your profile details" : "Your current profile information"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {saved && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    ✓ Profile updated successfully!
                  </p>
                </div>
              )}

              {isEditing ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => updateFormData('name', e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateFormData('email', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="institution">Institution</Label>
                      <Input
                        id="institution"
                        value={formData.institution}
                        onChange={(e) => updateFormData('institution', e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        value={formData.department}
                        onChange={(e) => updateFormData('department', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="title">Academic Title</Label>
                    <Select
                      value={formData.title}
                      onValueChange={(value) => updateFormData('title', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Professor">Professor</SelectItem>
                        <SelectItem value="Associate Professor">Associate Professor</SelectItem>
                        <SelectItem value="Assistant Professor">Assistant Professor</SelectItem>
                        <SelectItem value="Lecturer">Lecturer</SelectItem>
                        <SelectItem value="Teaching Assistant">Teaching Assistant</SelectItem>
                        <SelectItem value="Instructor">Instructor</SelectItem>
                        <SelectItem value="Dr.">Dr.</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => updateFormData('bio', e.target.value)}
                      className="mt-1"
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button onClick={handleSave}>
                      Save Changes
                    </Button>
                    <Button variant="outline" onClick={handleCancel}>
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Full Name</Label>
                      <p className="text-gray-900 mt-1">{currentCreator.name}</p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-600">Email Address</Label>
                      <p className="text-gray-900 mt-1">{currentCreator.email}</p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-600">Institution</Label>
                      <p className="text-gray-900 mt-1">{currentCreator.institution}</p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-600">Department</Label>
                      <p className="text-gray-900 mt-1">{currentCreator.department}</p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-600">Academic Title</Label>
                      <p className="text-gray-900 mt-1">
                        <Badge variant="outline">{currentCreator.title}</Badge>
                      </p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-600">Member Since</Label>
                      <p className="text-gray-900 mt-1">{formatDate(currentCreator.createdAt)}</p>
                    </div>
                  </div>

                  {currentCreator.bio && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Bio</Label>
                      <p className="text-gray-900 mt-1 leading-relaxed">{currentCreator.bio}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Quizzes Created</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{currentCreator.quizzesCreated}</div>
                <p className="text-xs text-gray-500 mt-1">Total assessments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Account Age</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {Math.ceil((Date.now() - new Date(currentCreator.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
                </div>
                <p className="text-xs text-gray-500 mt-1">Days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Last Active</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-gray-900">Today</div>
                <p className="text-xs text-gray-500 mt-1">Recently active</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your account preferences and data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">🚧 Coming Soon</h4>
                <p className="text-sm text-blue-700">
                  Additional settings like notification preferences, data export, and account deletion will be available in future updates.
                </p>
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
