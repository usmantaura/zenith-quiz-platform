"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

// Available demo quizzes
const availableQuizzes = [
  {
    id: 1,
    title: "Introduction to Psychology",
    description: "Basic concepts and theories in psychology",
    questions: 5,
    timeLimit: 30,
    difficulty: "Beginner",
    category: "Psychology",
    estimatedTime: "10-15 minutes"
  },
  {
    id: 2,
    title: "Basic Math Skills",
    description: "Fundamental mathematics concepts and problem solving",
    questions: 5,
    timeLimit: 25,
    difficulty: "Beginner",
    category: "Mathematics",
    estimatedTime: "12-18 minutes"
  },
  {
    id: 3,
    title: "English Grammar Basics",
    description: "Essential grammar rules and sentence structure",
    questions: 4,
    timeLimit: 20,
    difficulty: "Beginner",
    category: "English",
    estimatedTime: "8-12 minutes"
  },
  {
    id: 4,
    title: "Science Fundamentals",
    description: "Basic scientific concepts and the scientific method",
    questions: 5,
    timeLimit: 30,
    difficulty: "Intermediate",
    category: "Science",
    estimatedTime: "15-20 minutes"
  }
];

export default function TakeQuizPage() {
  const [currentStudent, setCurrentStudent] = useState<{id: string; name: string; studentId: string; quizzesTaken: number} | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for current student
  useEffect(() => {
    const checkCurrentStudent = () => {
      const savedStudent = localStorage.getItem('zenith-current-student');
      if (savedStudent) {
        try {
          const student = JSON.parse(savedStudent);
          setCurrentStudent(student);
        } catch (error) {
          console.error('Error loading current student:', error);
        }
      }
      setIsLoading(false);
    };

    checkCurrentStudent();
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Loading...</h1>
      </div>
    );
  }

  // No student logged in
  if (!currentStudent) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-blue-600 text-2xl">👤</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Student Login Required</h1>
        <p className="text-gray-600">
          You need to create a student profile or log in to take quizzes.
        </p>
        <Link href="/student-login">
          <Button size="lg" className="px-8">
            Go to Student Login
          </Button>
        </Link>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "bg-green-100 text-green-800";
      case "Intermediate": return "bg-yellow-100 text-yellow-800";
      case "Advanced": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const switchStudent = () => {
    localStorage.removeItem('zenith-current-student');
    window.location.href = '/student-login';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header with Student Info */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Available Quizzes</h1>
          <p className="text-gray-600 mt-2">
            Welcome, <strong>{currentStudent.name}</strong> (ID: {currentStudent.studentId})
          </p>
        </div>
        <Button variant="outline" onClick={switchStudent}>
          Switch Student
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{availableQuizzes.length}</div>
            <p className="text-sm text-gray-600">Available Quizzes</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">
              {availableQuizzes.filter(q => q.difficulty === "Beginner").length}
            </div>
            <p className="text-sm text-gray-600">Beginner Level</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-orange-600">
              {availableQuizzes.reduce((sum, quiz) => sum + quiz.questions, 0)}
            </div>
            <p className="text-sm text-gray-600">Total Questions</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-purple-600">{currentStudent.quizzesTaken || 0}</div>
            <p className="text-sm text-gray-600">Quizzes Taken</p>
          </CardContent>
        </Card>
      </div>

      {/* Quiz Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {availableQuizzes.map((quiz) => (
          <Card key={quiz.id} className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">{quiz.title}</CardTitle>
                  <CardDescription className="mt-2">
                    {quiz.description}
                  </CardDescription>
                </div>
                <Badge className={getDifficultyColor(quiz.difficulty)}>
                  {quiz.difficulty}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Questions:</span>
                  <span className="ml-2">{quiz.questions}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Time Limit:</span>
                  <span className="ml-2">{quiz.timeLimit} min</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Category:</span>
                  <span className="ml-2">{quiz.category}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Duration:</span>
                  <span className="ml-2">{quiz.estimatedTime}</span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Link href={`/quiz/${quiz.id}`}>
                  <Button className="w-full">
                    Start Quiz
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Getting Started Guide */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">🚀 Quiz Taking Tips</CardTitle>
          <CardDescription className="text-blue-700">
            Make the most of your quiz experience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
            <div>
              <h4 className="font-medium text-blue-800">Choose Based on Your Level</h4>
              <p className="text-sm text-blue-700">Start with "Beginner" quizzes if you're new to the subject.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
            <div>
              <h4 className="font-medium text-blue-800">Read Instructions Carefully</h4>
              <p className="text-sm text-blue-700">Each quiz starts with clear instructions and time information.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
            <div>
              <h4 className="font-medium text-blue-800">Take Your Time</h4>
              <p className="text-sm text-blue-700">Your progress is auto-saved, so you can think through each answer.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
            <div>
              <h4 className="font-medium text-blue-800">Review Your Results</h4>
              <p className="text-sm text-blue-700">After completion, review your answers to learn from mistakes.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendation */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="font-bold text-green-800 mb-2">👍 Recommended for Beginners</h3>
            <p className="text-green-700 mb-4">
              Start with "Introduction to Psychology" - it's designed to be user-friendly and help you get comfortable with the platform.
            </p>
            <Link href="/quiz/1">
              <Button className="bg-green-600 hover:bg-green-700">
                Start Recommended Quiz
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
