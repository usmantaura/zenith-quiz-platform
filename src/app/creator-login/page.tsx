"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

function ForgotPasswordForm({ creators, onClose }: {
  creators: CreatorProfile[];
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "reset" | "success">("email");
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const hashPassword = async (password: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + "zenith_salt_2024");
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleEmailSubmit = () => {
    if (!email.trim() || !validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    const creator = creators.find(c => c.email.toLowerCase() === email.trim().toLowerCase());
    if (!creator) {
      setError("No account found with this email address");
      return;
    }

    setCurrentCreator(creator);
    setError("");
    setStep("reset");
  };

  const handlePasswordReset = async () => {
    if (!newPassword || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setIsLoading(true);
    try {
      const hashedPassword = await hashPassword(newPassword);

      // Update creator's password
      const updatedCreators = creators.map(c =>
        c.id === currentCreator?.id
          ? { ...c, passwordHash: hashedPassword }
          : c
      );
      localStorage.setItem('zenith-creators', JSON.stringify(updatedCreators));

      setStep("success");
    } catch (error) {
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {step === "email" && (
        <>
          <div>
            <Label htmlFor="reset-email">Email Address</Label>
            <Input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="your.email@university.edu"
              className="mt-1"
            />
          </div>

          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button onClick={handleEmailSubmit} className="flex-1">
              Send Reset Link
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </>
      )}

      {step === "reset" && (
        <>
          <Alert className="border-blue-200 bg-blue-50">
            <AlertDescription className="text-blue-800">
              Create a new password for: {currentCreator?.email}
            </AlertDescription>
          </Alert>

          <div>
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter new password"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="confirm-new-password">Confirm New Password</Label>
            <Input
              id="confirm-new-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
              placeholder="Confirm new password"
              className="mt-1"
            />
          </div>

          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              onClick={handlePasswordReset}
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </>
      )}

      {step === "success" && (
        <>
          <Alert className="border-green-200 bg-green-50">
            <AlertDescription className="text-green-800">
              ✓ Password reset successfully! You can now sign in with your new password.
            </AlertDescription>
          </Alert>

          <Button onClick={onClose} className="w-full">
            Continue to Sign In
          </Button>
        </>
      )}
    </div>
  );
}

export default function CreatorLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const router = useRouter();

  // Load existing creators and check if already logged in
  useEffect(() => {
    // Check if already logged in
    const currentCreator = localStorage.getItem('zenith-current-creator');
    if (currentCreator) {
      router.push('/dashboard');
      return;
    }

    // Load existing creators
    const savedCreators = localStorage.getItem('zenith-creators');
    if (savedCreators) {
      try {
        const parsedCreators = JSON.parse(savedCreators);
        setCreators(parsedCreators);
      } catch (error) {
        console.error('Error loading creators:', error);
      }
    }
  }, [router]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Simple hash function for demo purposes (same as registration)
  const hashPassword = async (password: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + "zenith_salt_2024");
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleLogin = async () => {
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!password) {
      setError("Please enter your password");
      return;
    }

    setIsLoading(true);

    try {
      // Find creator by email
      const creator = creators.find(c => c.email.toLowerCase() === email.trim().toLowerCase());

      if (!creator) {
        setError("Invalid email or password. Please check your credentials.");
        setIsLoading(false);
        return;
      }

      // Verify password
      const hashedPassword = await hashPassword(password);
      if (hashedPassword !== creator.passwordHash) {
        setError("Invalid email or password. Please check your credentials.");
        setIsLoading(false);
        return;
      }

      // Update last active time
      const updatedCreators = creators.map(c =>
        c.id === creator.id
          ? { ...c, lastActive: new Date().toISOString() }
          : c
      );
      localStorage.setItem('zenith-creators', JSON.stringify(updatedCreators));

      // Set current creator
      localStorage.setItem('zenith-current-creator', JSON.stringify({
        ...creator,
        lastActive: new Date().toISOString()
      }));

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      setError("An error occurred while signing in. Please try again.");
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };



  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Creator Sign In</h1>
        <p className="text-gray-600 mt-2">Access your Zenith creator dashboard and manage your quizzes</p>
      </div>

      {/* Email Login */}
      <Card>
        <CardHeader>
          <CardTitle>Sign In to Your Account</CardTitle>
          <CardDescription>
            Enter your email address and password to access your creator dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              onKeyPress={handleKeyPress}
              placeholder="your.email@university.edu"
              className="mt-1"
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                onKeyPress={handleKeyPress}
                placeholder="Enter your password"
                className="mt-1 pr-10"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                disabled={isLoading}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          <Button
            onClick={handleLogin}
            className="w-full"
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>

          <div className="text-center text-sm text-gray-600">
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-blue-600 hover:underline"
            >
              Forgot your password?
            </button>
          </div>

          <div className="text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <Link href="/creator-register" className="text-blue-600 hover:underline">
              Create one here
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Existing Creators */}
      {creators.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Accounts</CardTitle>
            <CardDescription>
              Click to auto-fill your email address
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {creators.slice(0, 3).map((creator) => (
                <div
                  key={creator.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setEmail(creator.email)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-medium text-gray-900">{creator.name}</h3>
                      <Badge variant="outline">{creator.title}</Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>{creator.email}</p>
                      <p>{creator.institution} • {creator.department}</p>
                      <p>Last active: {formatDate(creator.lastActive)}</p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEmail(creator.email);
                    }}
                    className="ml-4"
                  >
                    Use This Email
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Forgot Password Dialog */}
      <Dialog open={showForgotPassword} onOpenChange={setShowForgotPassword}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Your Password</DialogTitle>
            <DialogDescription>
              Enter your email address and we'll help you reset your password
            </DialogDescription>
          </DialogHeader>

          <ForgotPasswordForm
            creators={creators}
            onClose={() => setShowForgotPassword(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">📋 Quick Start Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">New to Zenith?</h4>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Click "Create one here" to register</li>
                <li>2. Fill in your professional details</li>
                <li>3. Start creating engaging quizzes</li>
                <li>4. Analyze student performance</li>
              </ol>
            </div>

            <div>
              <h4 className="font-medium text-blue-800 mb-2">Returning User?</h4>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Enter your registered email and password</li>
                <li>2. Or use Recent Accounts to auto-fill email</li>
                <li>3. Forgot password? Use the reset option</li>
                <li>4. Access your dashboard securely</li>
              </ol>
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
