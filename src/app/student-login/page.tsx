"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface StudentProfile {
  id: string;
  name: string;
  studentId: string;
  createdAt: string;
  lastActive: string;
  quizzesTaken: number;
}

export default function StudentLoginPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const router = useRouter();

  // Load existing students from localStorage
  useEffect(() => {
    const savedStudents = localStorage.getItem('zenith-students');
    if (savedStudents) {
      try {
        const parsedStudents = JSON.parse(savedStudents);
        setStudents(parsedStudents);
      } catch (error) {
        console.error('Error loading students:', error);
      }
    }
  }, []);

  const saveStudents = (updatedStudents: StudentProfile[]) => {
    localStorage.setItem('zenith-students', JSON.stringify(updatedStudents));
    setStudents(updatedStudents);
  };

  const createNewStudent = () => {
    if (!newStudentName.trim() || !newStudentId.trim()) {
      alert('Please enter both name and student ID');
      return;
    }

    // Check if student ID already exists
    if (students.some(student => student.studentId === newStudentId.trim())) {
      alert('Student ID already exists. Please use a different ID.');
      return;
    }

    const newStudent: StudentProfile = {
      id: Date.now().toString(),
      name: newStudentName.trim(),
      studentId: newStudentId.trim(),
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      quizzesTaken: 0
    };

    const updatedStudents = [...students, newStudent];
    saveStudents(updatedStudents);

    // Clear form
    setNewStudentName("");
    setNewStudentId("");
    setIsCreating(false);

    // Auto-select the new student
    selectStudent(newStudent.id);
  };

  const selectStudent = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      // Update last active time
      const updatedStudents = students.map(s =>
        s.id === studentId
          ? { ...s, lastActive: new Date().toISOString() }
          : s
      );
      saveStudents(updatedStudents);

      // Save current student to localStorage
      localStorage.setItem('zenith-current-student', JSON.stringify(student));

      // Redirect to quiz selection
      router.push('/take-quiz');
    }
  };

  const deleteStudent = (studentId: string) => {
    if (confirm('Are you sure you want to delete this student profile? All their quiz results will be lost.')) {
      const updatedStudents = students.filter(s => s.id !== studentId);
      saveStudents(updatedStudents);

      // Clear any saved results for this student
      const student = students.find(s => s.id === studentId);
      if (student) {
        // Remove all quiz results for this student
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith(`quiz-`) && key.includes(`-student-${student.studentId}`)) {
            localStorage.removeItem(key);
          }
        });
      }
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

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Student Portal</h1>
        <p className="text-gray-600 mt-2">Create your profile or select an existing one to start taking quizzes</p>
      </div>

      {/* Create New Student Profile */}
      <Card>
        <CardHeader>
          <CardTitle>New Student Registration</CardTitle>
          <CardDescription>
            First time here? Create your student profile to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isCreating ? (
            <div className="text-center">
              <Button onClick={() => setIsCreating(true)} className="px-8">
                + Create New Student Profile
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="student-name">Full Name</Label>
                  <Input
                    id="student-name"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="e.g., Sarah Johnson"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="student-id">Student ID</Label>
                  <Input
                    id="student-id"
                    value={newStudentId}
                    onChange={(e) => setNewStudentId(e.target.value)}
                    placeholder="e.g., 2024001, SJ001, etc."
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={createNewStudent}>
                  Create Profile
                </Button>
                <Button variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Existing Students */}
      {students.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Existing Student Profiles</CardTitle>
            <CardDescription>
              Select your profile to continue where you left off
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {students.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-medium text-gray-900">{student.name}</h3>
                      <Badge variant="outline">ID: {student.studentId}</Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Quizzes taken: {student.quizzesTaken}</p>
                      <p>Last active: {formatDate(student.lastActive)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => selectStudent(student.id)}
                      className="px-6"
                    >
                      Start Taking Quizzes
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteStudent(student.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">📋 How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">For New Students:</h4>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Click "Create New Student Profile"</li>
                <li>2. Enter your full name and student ID</li>
                <li>3. Your profile will be saved for future use</li>
                <li>4. You'll be taken to the quiz selection page</li>
              </ol>
            </div>

            <div>
              <h4 className="font-medium text-blue-800 mb-2">For Returning Students:</h4>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Find your name in the list below</li>
                <li>2. Click "Start Taking Quizzes"</li>
                <li>3. All your previous results will be saved</li>
                <li>4. Continue from where you left off</li>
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
