"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

// Quiz data with real questions
const quizzes = {
  "1": {
    id: 1,
    title: "Introduction to Psychology",
    description: "Basic concepts and theories in psychology",
    timeLimit: 30,
    questions: [
      {
        id: "1",
        type: "multiple-choice" as const,
        question: "What is the definition of psychology?",
        options: [
          "The study of the mind and behavior",
          "The study of the brain only",
          "The study of mental illness",
          "The study of human emotions"
        ],
        correctAnswer: 0,
        points: 2
      },
      {
        id: "2",
        type: "true-false" as const,
        question: "Sigmund Freud is considered the father of modern psychology.",
        correctAnswer: false,
        points: 1
      },
      {
        id: "3",
        type: "multiple-choice" as const,
        question: "Which of the following is NOT a major school of psychological thought?",
        options: [
          "Behaviorism",
          "Cognitive Psychology",
          "Humanistic Psychology",
          "Botanical Psychology"
        ],
        correctAnswer: 3,
        points: 2
      },
      {
        id: "4",
        type: "fill-blank" as const,
        question: "The process by which we organize and interpret sensory information is called _______.",
        correctAnswer: "perception",
        points: 2
      },
      {
        id: "5",
        type: "short-answer" as const,
        question: "Explain the difference between classical conditioning and operant conditioning. Provide one example of each.",
        correctAnswer: "Classical conditioning involves learning through association, while operant conditioning involves learning through consequences.",
        points: 3
      }
    ]
  },
  "2": {
    id: 2,
    title: "Basic Math Skills",
    description: "Fundamental mathematics concepts and problem solving",
    timeLimit: 25,
    questions: [
      {
        id: "1",
        type: "multiple-choice" as const,
        question: "What is 15 + 27?",
        options: ["40", "41", "42", "43"],
        correctAnswer: 2,
        points: 1
      },
      {
        id: "2",
        type: "multiple-choice" as const,
        question: "What is 8 × 7?",
        options: ["54", "55", "56", "57"],
        correctAnswer: 2,
        points: 1
      },
      {
        id: "3",
        type: "fill-blank" as const,
        question: "What is the square root of 64? _______",
        correctAnswer: "8",
        points: 2
      },
      {
        id: "4",
        type: "true-false" as const,
        question: "The sum of angles in a triangle is always 180 degrees.",
        correctAnswer: true,
        points: 1
      },
      {
        id: "5",
        type: "multiple-choice" as const,
        question: "What is 25% of 80?",
        options: ["15", "20", "25", "30"],
        correctAnswer: 1,
        points: 2
      }
    ]
  },
  "3": {
    id: 3,
    title: "English Grammar Basics",
    description: "Essential grammar rules and sentence structure",
    timeLimit: 20,
    questions: [
      {
        id: "1",
        type: "multiple-choice" as const,
        question: "Which sentence is grammatically correct?",
        options: [
          "He don't like ice cream",
          "He doesn't like ice cream",
          "He doesn't likes ice cream",
          "He don't likes ice cream"
        ],
        correctAnswer: 1,
        points: 1
      },
      {
        id: "2",
        type: "fill-blank" as const,
        question: "The cat is _____ the table. (Use a preposition)",
        correctAnswer: "on",
        points: 1
      },
      {
        id: "3",
        type: "true-false" as const,
        question: "The sentence 'Me and John went to the store' is grammatically correct.",
        correctAnswer: false,
        points: 1
      },
      {
        id: "4",
        type: "multiple-choice" as const,
        question: "What is the plural form of 'child'?",
        options: ["childs", "children", "childrens", "childes"],
        correctAnswer: 1,
        points: 1
      }
    ]
  },
  "4": {
    id: 4,
    title: "Science Fundamentals",
    description: "Basic scientific concepts and the scientific method",
    timeLimit: 30,
    questions: [
      {
        id: "1",
        type: "multiple-choice" as const,
        question: "What is the chemical symbol for water?",
        options: ["H2O", "CO2", "NaCl", "O2"],
        correctAnswer: 0,
        points: 1
      },
      {
        id: "2",
        type: "true-false" as const,
        question: "The sun is a star.",
        correctAnswer: true,
        points: 1
      },
      {
        id: "3",
        type: "fill-blank" as const,
        question: "A hypothesis must be _______ to be scientific.",
        correctAnswer: "testable",
        points: 2
      },
      {
        id: "4",
        type: "multiple-choice" as const,
        question: "How many bones are in the adult human body?",
        options: ["106", "206", "306", "406"],
        correctAnswer: 1,
        points: 2
      },
      {
        id: "5",
        type: "short-answer" as const,
        question: "Explain what photosynthesis is and why it's important for life on Earth.",
        correctAnswer: "Photosynthesis is the process by which plants convert sunlight, carbon dioxide, and water into glucose and oxygen. It's important because it produces oxygen for life and forms the base of food chains.",
        points: 3
      }
    ]
  }
};

export default function QuizClient({ id }: { id: string }) {
  const quiz = quizzes[id as keyof typeof quizzes];
  const [currentStudent, setCurrentStudent] = useState<{id: string; name: string; studentId: string; quizzesTaken: number} | null>(null);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number | boolean>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleSubmitQuiz = useCallback(() => {
    // Calculate score
    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    quiz.questions.forEach(question => {
      totalPoints += question.points;
      const userAnswer = answers[question.id];

      if (question.type === "multiple-choice" && userAnswer === question.correctAnswer) {
        correctAnswers++;
        earnedPoints += question.points;
      } else if (question.type === "true-false" && userAnswer === question.correctAnswer) {
        correctAnswers++;
        earnedPoints += question.points;
      } else if (question.type === "fill-blank" &&
                 typeof userAnswer === "string" &&
                 userAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase()) {
        correctAnswers++;
        earnedPoints += question.points;
      } else if (question.type === "short-answer" && userAnswer && typeof userAnswer === "string" && userAnswer.trim().length > 10) {
        // Give partial credit for short answers if they wrote something substantial
        earnedPoints += Math.floor(question.points * 0.8);
      }
    });

    const percentage = Math.round((earnedPoints / totalPoints) * 100);

    // Save results with student information
    const results = {
      quizId: quiz.id,
      quizTitle: quiz.title,
      earnedPoints,
      totalPoints,
      percentage,
      correctAnswers,
      totalQuestions: quiz.questions.length,
      timeSpent: quiz.timeLimit * 60 - timeRemaining,
      completedAt: new Date().toISOString(),
      studentId: currentStudent?.studentId,
      studentName: currentStudent?.name
    };

    // Save results with student-specific key
    const resultKey = `quiz-${quiz.id}-student-${currentStudent?.studentId}-${Date.now()}`;
    localStorage.setItem(resultKey, JSON.stringify(results));

    // Update student's quiz count
    if (currentStudent) {
      const students = JSON.parse(localStorage.getItem('zenith-students') || '[]');
      const updatedStudents = students.map((student: {id: string; quizzesTaken: number}) =>
        student.id === currentStudent.id
          ? { ...student, quizzesTaken: (student.quizzesTaken || 0) + 1, lastActive: new Date().toISOString() }
          : student
      );
      localStorage.setItem('zenith-students', JSON.stringify(updatedStudents));

      // Update current student data
      const updatedCurrentStudent = { ...currentStudent, quizzesTaken: (currentStudent.quizzesTaken || 0) + 1 };
      localStorage.setItem('zenith-current-student', JSON.stringify(updatedCurrentStudent));
      setCurrentStudent(updatedCurrentStudent);
    }

    setQuizCompleted(true);
    setShowResults(true);
  }, [quiz, answers, timeRemaining, currentStudent]);

  // Load current student
  useEffect(() => {
    const savedStudent = localStorage.getItem('zenith-current-student');
    if (savedStudent) {
      try {
        const student = JSON.parse(savedStudent);
        setCurrentStudent(student);
      } catch (error) {
        console.error('Error loading current student:', error);
      }
    }
  }, []);

  // Initialize timer when quiz starts
  useEffect(() => {
    if (quizStarted && quiz) {
      setTimeRemaining(quiz.timeLimit * 60);
    }
  }, [quizStarted, quiz]);

  // Timer countdown
  useEffect(() => {
    if (quizStarted && !quizCompleted && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [quizStarted, quizCompleted, timeRemaining, handleSubmitQuiz]);

  // Auto-save progress
  useEffect(() => {
    if (quizStarted && quiz) {
      localStorage.setItem(`quiz-${quiz.id}-progress`, JSON.stringify(answers));
    }
  }, [answers, quizStarted, quiz]);

  if (!quiz) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Quiz Not Found</h1>
        <p className="text-gray-600">The quiz you're looking for doesn't exist.</p>
        <Link href="/take-quiz">
          <Button>Back to Quizzes</Button>
        </Link>
      </div>
    );
  }

  if (!currentStudent) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-blue-600 text-2xl">👤</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Student Login Required</h1>
        <p className="text-gray-600">
          You need to be logged in as a student to take this quiz.
        </p>
        <Link href="/student-login">
          <Button size="lg" className="px-8">
            Go to Student Login
          </Button>
        </Link>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId: string, answer: string | number | boolean) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };


  const renderQuestion = () => {
    const answer = answers[currentQuestion.id];

    switch (currentQuestion.type) {
      case "multiple-choice":
        return (
          <div className="space-y-3">
            {currentQuestion.options?.map((option, index) => (
              <label key={index} className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  checked={answer === index}
                  onChange={() => handleAnswerChange(currentQuestion.id, index)}
                  className="h-4 w-4 text-blue-600"
                />
                <span className="flex-1 text-gray-800">{option}</span>
              </label>
            ))}
          </div>
        );

      case "true-false":
        return (
          <div className="space-y-3">
            <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <input
                type="radio"
                name={`question-${currentQuestion.id}`}
                checked={answer === true}
                onChange={() => handleAnswerChange(currentQuestion.id, true)}
                className="h-4 w-4 text-blue-600"
              />
              <span className="flex-1 text-gray-800">True</span>
            </label>
            <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <input
                type="radio"
                name={`question-${currentQuestion.id}`}
                checked={answer === false}
                onChange={() => handleAnswerChange(currentQuestion.id, false)}
                className="h-4 w-4 text-blue-600"
              />
              <span className="flex-1 text-gray-800">False</span>
            </label>
          </div>
        );

      case "fill-blank":
        return (
          <div>
            <Input
              placeholder="Enter your answer here..."
              value={typeof answer === "string" ? answer : ""}
              onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
              className="text-lg p-4"
            />
          </div>
        );

      case "short-answer":
        return (
          <div>
            <Textarea
              placeholder="Enter your detailed answer here..."
              value={typeof answer === "string" ? answer : ""}
              onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
              className="min-h-32 text-base"
            />
            <p className="text-sm text-gray-500 mt-2">
              Write a thorough response. This question is worth {currentQuestion.points} points.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  if (showResults) {
    const results = JSON.parse(localStorage.getItem(`quiz-${quiz.id}-results`) || '{}');

    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-green-600 text-2xl">✓</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Completed!</h1>
          <p className="text-gray-600 mt-2">Great job! Here are your results for {quiz.title}.</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Your Score</CardTitle>
            <div className="text-4xl font-bold text-green-600 my-4">
              {results.percentage}%
            </div>
            <CardDescription>
              You earned {results.earnedPoints} out of {results.totalPoints} points
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Correct Answers:</span>
              <span className="font-medium">{results.correctAnswers} out of {results.totalQuestions}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Time Taken:</span>
              <span className="font-medium">{Math.floor(results.timeSpent / 60)} minutes {results.timeSpent % 60} seconds</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Passing Score:</span>
              <span className="font-medium">70%</span>
            </div>

            <Separator />

            <div className="text-center">
              <Badge variant={results.percentage >= 70 ? "default" : "destructive"} className="text-sm px-4 py-2">
                {results.percentage >= 70 ? "PASSED" : "NEEDS IMPROVEMENT"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4 justify-center">
          <Link href="/my-results">
            <Button variant="outline">View All Results</Button>
          </Link>
          <Link href="/take-quiz">
            <Button>Take Another Quiz</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">{quiz.title}</h1>
          <p className="text-gray-600 mt-2">{quiz.description}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quiz Instructions</CardTitle>
            <CardDescription>
              Please read these instructions carefully before starting
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 text-sm font-bold">?</span>
                </div>
                <div>
                  <p className="font-medium">Questions</p>
                  <p className="text-sm text-gray-500">{quiz.questions.length} questions</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 text-sm font-bold">⏱</span>
                </div>
                <div>
                  <p className="font-medium">Time Limit</p>
                  <p className="text-sm text-gray-500">{quiz.timeLimit} minutes</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-purple-600 text-sm font-bold">💾</span>
                </div>
                <div>
                  <p className="font-medium">Auto-Save</p>
                  <p className="text-sm text-gray-500">Progress saved automatically</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <span className="text-orange-600 text-sm font-bold">↩</span>
                </div>
                <div>
                  <p className="font-medium">Navigation</p>
                  <p className="text-sm text-gray-500">Navigate between questions</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <h4 className="font-medium">Important Guidelines:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Answer all questions to the best of your ability</li>
                <li>• Your progress is automatically saved as you go</li>
                <li>• You can navigate back to previous questions</li>
                <li>• Submit your quiz before the time limit expires</li>
                <li>• You'll receive your results immediately after submission</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button size="lg" onClick={() => setQuizStarted(true)} className="px-8">
            Start Quiz
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with progress and timer */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{quiz.title}</h1>
          <p className="text-gray-600">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
        </div>

        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">
            {formatTime(timeRemaining)}
          </div>
          <p className="text-sm text-gray-500">Time remaining</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between text-xs text-gray-500">
          <span>{Math.round(progress)}% Complete</span>
          <span>{quiz.questions.length - currentQuestionIndex - 1} questions remaining</span>
        </div>
      </div>

      {/* Question card */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="outline">Question {currentQuestionIndex + 1}</Badge>
                <Badge>{currentQuestion.type.replace("-", " ")}</Badge>
                <Badge variant="secondary">{currentQuestion.points} points</Badge>
              </div>
              <CardTitle className="text-xl leading-relaxed">{currentQuestion.question}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {renderQuestion()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
        >
          Previous
        </Button>

        <div className="flex gap-2">
          {quiz.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                index === currentQuestionIndex
                  ? "bg-blue-600 text-white"
                  : answers[quiz.questions[index].id] !== undefined
                  ? "bg-green-100 text-green-700 border border-green-300"
                  : "bg-gray-100 text-gray-600 border border-gray-300"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex === quiz.questions.length - 1 ? (
          <Button onClick={handleSubmitQuiz} className="px-8">
            Submit Quiz
          </Button>
        ) : (
          <Button onClick={() => setCurrentQuestionIndex(prev => Math.min(quiz.questions.length - 1, prev + 1))}>
            Next
          </Button>
        )}
      </div>

      {/* Auto-save indicator */}
      <div className="text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Your progress is automatically saved
        </p>
      </div>
    </div>
  );
}
