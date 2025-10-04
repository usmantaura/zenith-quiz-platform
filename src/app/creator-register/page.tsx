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
import Link from "next/link";
import { useRouter } from "next/navigation";

interface CreatorProfile {
  id: string;
  name: string;
  email: string;
  institution: string;
  department: string;
  title: string;
  bio: string;
  passwordHash: string;
  createdAt: string;
  lastActive: string;
  quizzesCreated: number;
}

export default function CreatorRegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    institution: "",
    department: "",
    title: "Professor",
    bio: "",
    password: "",
    confirmPassword: ""
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Check if creator is already logged in
  useEffect(() => {
    const currentCreator = localStorage.getItem('zenith-current-creator');
    if (currentCreator) {
      router.push('/dashboard');
    }
  }, [router]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Simple hash function for demo purposes (in production, use proper bcrypt or similar)
  const hashPassword = async (password: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + "zenith_salt_2024");
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const validatePassword = (password: string) => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return "Password must contain at least one lowercase letter";
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/(?=.*\d)/.test(password)) {
      return "Password must contain at least one number";
    }
    if (!/(?=.*[@$!%*?&])/.test(password)) {
      return "Password must contain at least one special character (@$!%*?&)";
    }
    return null;
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Full name is required");
      return false;
    }
    if (!formData.email.trim()) {
      setError("Email address is required");
      return false;
    }
    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!formData.institution.trim()) {
      setError("Institution name is required");
      return false;
    }
    if (!formData.department.trim()) {
      setError("Department is required");
      return false;
    }
    if (!formData.password) {
      setError("Password is required");
      return false;
    }
    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setError(passwordError);
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    setError("");

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Check if email already exists
      const existingCreators = JSON.parse(localStorage.getItem('zenith-creators') || '[]');
      if (existingCreators.some((creator: CreatorProfile) => creator.email === formData.email.trim())) {
        setError("An account with this email already exists. Please sign in instead.");
        setIsLoading(false);
        return;
      }

      // Hash password
      const hashedPassword = await hashPassword(formData.password);

      // Create new creator profile
      const newCreator: CreatorProfile = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        institution: formData.institution.trim(),
        department: formData.department.trim(),
        title: formData.title,
        bio: formData.bio.trim(),
        passwordHash: hashedPassword,
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        quizzesCreated: 0
      };

      // Save to localStorage
      const updatedCreators = [...existingCreators, newCreator];
      localStorage.setItem('zenith-creators', JSON.stringify(updatedCreators));
      localStorage.setItem('zenith-current-creator', JSON.stringify(newCreator));

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      setError("An error occurred while creating your account. Please try again.");
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError(""); // Clear error when user starts typing
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Create Creator Account</h1>
        <p className="text-gray-600 mt-2">Join Zenith and start creating engaging assessments for your students</p>
      </div>

      {/* Registration Form */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Please provide your details to create your educator account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                placeholder="e.g., Dr. Sarah Johnson"
                className="mt-1"
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData('email', e.target.value)}
                placeholder="sarah.johnson@university.edu"
                className="mt-1"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Security */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type={showPasswords ? "text" : "password"}
                value={formData.password}
                onChange={(e) => updateFormData('password', e.target.value)}
                placeholder="Create a strong password"
                className="mt-1"
                disabled={isLoading}
              />
              {formData.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${formData.password.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className={formData.password.length >= 8 ? 'text-green-600' : 'text-gray-500'}>
                      At least 8 characters
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${/(?=.*[a-z])(?=.*[A-Z])/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className={/(?=.*[a-z])(?=.*[A-Z])/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>
                      Upper & lowercase letters
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${/(?=.*\d)/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className={/(?=.*\d)/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>
                      At least one number
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${/(?=.*[@$!%*?&])/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className={/(?=.*[@$!%*?&])/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>
                      Special character (@$!%*?&)
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                type={showPasswords ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                placeholder="Confirm your password"
                className="mt-1"
                disabled={isLoading}
              />
              {formData.confirmPassword && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${formData.password === formData.confirmPassword ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className={formData.password === formData.confirmPassword ? 'text-green-600' : 'text-red-600'}>
                      {formData.password === formData.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="showPasswords"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
              className="rounded border-gray-300"
            />
            <Label htmlFor="showPasswords" className="text-sm cursor-pointer">
              Show passwords
            </Label>
          </div>

          {/* Professional Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="institution">Institution *</Label>
              <Input
                id="institution"
                value={formData.institution}
                onChange={(e) => updateFormData('institution', e.target.value)}
                placeholder="e.g., Stanford University"
                className="mt-1"
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="department">Department *</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => updateFormData('department', e.target.value)}
                placeholder="e.g., Psychology Department"
                className="mt-1"
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="title">Academic Title</Label>
            <Select
              value={formData.title}
              onValueChange={(value) => updateFormData('title', value)}
              disabled={isLoading}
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
            <Label htmlFor="bio">Bio (Optional)</Label>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => updateFormData('bio', e.target.value)}
              placeholder="Brief description about yourself and your teaching focus..."
              className="mt-1"
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be shown to students when they take your quizzes
            </p>
          </div>

          <Separator />

          {/* Submit */}
          <div className="space-y-4">
            <Button
              onClick={handleRegister}
              className="w-full"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>

            <div className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link href="/creator-login" className="text-blue-600 hover:underline">
                Sign in here
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">Why Create a Creator Account?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">✨ Platform Features</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Unlimited quiz creation</li>
                <li>• Advanced analytics and insights</li>
                <li>• Multiple question types</li>
                <li>• Auto-grading and feedback</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-blue-800 mb-2">📊 Account Benefits</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Track student performance</li>
                <li>• Save and reuse quiz templates</li>
                <li>• Export results and reports</li>
                <li>• Collaborate with colleagues</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Back to Home */}
      <div className="text-center">
        <Link href="/">
          <Button variant="outline">
            ← Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
