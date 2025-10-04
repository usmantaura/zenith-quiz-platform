"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock analytics data
const mockQuizData = {
  id: 1,
  title: "Introduction to Psychology",
  totalResponses: 42,
  averageScore: 78,
  averageTime: 22,
  passRate: 85,
  completionRate: 95,
  lastResponse: "2 hours ago"
};

const mockScoreDistribution = [
  { range: "90-100%", count: 8, percentage: 19 },
  { range: "80-89%", count: 14, percentage: 33 },
  { range: "70-79%", count: 12, percentage: 29 },
  { range: "60-69%", count: 6, percentage: 14 },
  { range: "Below 60%", count: 2, percentage: 5 },
];

const mockQuestionAnalysis = [
  {
    id: 1,
    question: "What is the definition of psychology?",
    type: "Multiple Choice",
    correctRate: 92,
    avgTime: 45,
    difficulty: "Easy",
    mostMissedOption: "The study of the brain only"
  },
  {
    id: 2,
    question: "Sigmund Freud is considered the father of modern psychology.",
    type: "True/False",
    correctRate: 68,
    avgTime: 32,
    difficulty: "Medium",
    mostMissedOption: "False (correct answer is False)"
  },
  {
    id: 3,
    question: "Which is NOT a major school of psychological thought?",
    type: "Multiple Choice",
    correctRate: 45,
    avgTime: 78,
    difficulty: "Hard",
    mostMissedOption: "Cognitive Psychology"
  },
  {
    id: 4,
    question: "The process by which we organize sensory information is called ____.",
    type: "Fill in Blank",
    correctRate: 73,
    avgTime: 65,
    difficulty: "Medium",
    mostMissedOption: "Various incorrect answers"
  },
  {
    id: 5,
    question: "Explain classical vs operant conditioning with examples.",
    type: "Short Answer",
    correctRate: 82,
    avgTime: 285,
    difficulty: "Medium",
    mostMissedOption: "Manual grading required"
  }
];

const mockStudentResponses = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice.j@university.edu",
    score: 85,
    timeSpent: 18,
    completedAt: "2024-01-20 14:30",
    status: "Completed",
    needsReview: false
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob.s@university.edu",
    score: 92,
    timeSpent: 25,
    completedAt: "2024-01-20 15:45",
    status: "Completed",
    needsReview: false
  },
  {
    id: 3,
    name: "Carol Davis",
    email: "carol.d@university.edu",
    score: 45,
    timeSpent: 30,
    completedAt: "2024-01-20 16:20",
    status: "Completed",
    needsReview: true
  },
  {
    id: 4,
    name: "David Wilson",
    email: "david.w@university.edu",
    score: 78,
    timeSpent: 20,
    completedAt: "2024-01-20 17:10",
    status: "Completed",
    needsReview: false
  },
];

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

export default function AnalyticsPage() {
  const [selectedQuiz, setSelectedQuiz] = useState("1");
  const [timeRange, setTimeRange] = useState("week");
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check creator authentication
  useEffect(() => {
    const savedCreator = localStorage.getItem('zenith-current-creator');
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator);
        setCurrentCreator(creator);
      } catch (error) {
        console.error('Error loading current creator:', error);
      }
    }
    setIsLoading(false);
  }, []);

  // Show loading state
  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Loading...</h1>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!currentCreator) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-blue-600 text-2xl">👨‍🏫</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Creator Login Required</h1>
        <p className="text-gray-600">
          You need to be logged in as a creator to view analytics.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/creator-login">
            <Button size="lg" className="px-8">
              Sign In
            </Button>
          </Link>
          <Link href="/creator-register">
            <Button variant="outline" size="lg" className="px-8">
              Create Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "text-green-600 bg-green-100";
      case "Medium": return "text-yellow-600 bg-yellow-100";
      case "Hard": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getCorrectRateColor = (rate: number) => {
    if (rate >= 80) return "text-green-600";
    if (rate >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">Deep insights into quiz performance and student learning</p>
        </div>

        <div className="flex gap-3">
          <Select value={selectedQuiz} onValueChange={setSelectedQuiz}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select Quiz" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Introduction to Psychology</SelectItem>
              <SelectItem value="2">Research Methods</SelectItem>
              <SelectItem value="3">Cognitive Psychology</SelectItem>
            </SelectContent>
          </Select>

          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockQuizData.totalResponses}</div>
            <p className="text-xs text-green-600 mt-1">+5 this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockQuizData.averageScore}%</div>
            <p className="text-xs text-green-600 mt-1">+2% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Pass Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockQuizData.passRate}%</div>
            <p className="text-xs text-yellow-600 mt-1">-1% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Avg Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockQuizData.averageTime}m</div>
            <p className="text-xs text-gray-500 mt-1">Out of 30m limit</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="questions">Question Analysis</TabsTrigger>
          <TabsTrigger value="students">Student Responses</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Score Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Score Distribution</CardTitle>
              <CardDescription>
                How students performed across different score ranges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockScoreDistribution.map((range, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <span className="w-20 text-sm font-medium">{range.range}</span>
                      <div className="flex-1">
                        <Progress value={range.percentage} className="h-2" />
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">{range.count} students</span>
                      <span className="font-medium w-12 text-right">{range.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Performance Trends */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Completion Rate</CardTitle>
                <CardDescription>
                  Percentage of students who completed the quiz
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-3xl font-bold text-green-600">{mockQuizData.completionRate}%</div>
                <Progress value={mockQuizData.completionRate} className="h-3" />
                <p className="text-sm text-gray-600">
                  {Math.round(mockQuizData.totalResponses * (mockQuizData.completionRate / 100))} out of {mockQuizData.totalResponses} students completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Time Usage</CardTitle>
                <CardDescription>
                  How students used the available time
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-3xl font-bold text-blue-600">
                  {Math.round((mockQuizData.averageTime / 30) * 100)}%
                </div>
                <Progress value={(mockQuizData.averageTime / 30) * 100} className="h-3" />
                <p className="text-sm text-gray-600">
                  Average: {mockQuizData.averageTime} minutes of 30 minutes available
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="questions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Question Performance Analysis</CardTitle>
              <CardDescription>
                Detailed breakdown of how students performed on each question
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Question</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Correct Rate</TableHead>
                    <TableHead>Avg Time</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead>Most Missed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockQuestionAnalysis.map((question) => (
                    <TableRow key={question.id}>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium text-sm leading-relaxed">
                            {question.question}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {question.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={`font-medium ${getCorrectRateColor(question.correctRate)}`}>
                          {question.correctRate}%
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {question.avgTime}s
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs ${getDifficultyColor(question.difficulty)}`}
                        >
                          {question.difficulty}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-gray-600 max-w-xs">
                        {question.mostMissedOption}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Question Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>
                Suggested improvements based on question performance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="font-medium text-red-800 mb-2">⚠️ Question 3 needs attention</h4>
                <p className="text-sm text-red-700">
                  Only 45% of students answered correctly. Consider reviewing the wording or providing additional context.
                </p>
              </div>

              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">💡 Question 2 may be misleading</h4>
                <p className="text-sm text-yellow-700">
                  68% correct rate suggests some confusion. The statement about Freud might need clarification.
                </p>
              </div>

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">✅ Question 1 is performing well</h4>
                <p className="text-sm text-green-700">
                  92% correct rate indicates this question effectively tests basic knowledge.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Individual Student Responses</CardTitle>
                <CardDescription>
                  Review and grade individual student submissions
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                Export Data
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Time Spent</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockStudentResponses.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{student.name}</p>
                          <p className="text-sm text-gray-500">{student.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getCorrectRateColor(student.score)}`}>
                            {student.score}%
                          </span>
                          {student.score >= 70 && <Badge variant="default" className="text-xs">Pass</Badge>}
                          {student.score < 70 && <Badge variant="destructive" className="text-xs">Fail</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {student.timeSpent}m
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {student.completedAt}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant={student.needsReview ? "destructive" : "secondary"}>
                            {student.needsReview ? "Needs Review" : "Graded"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                          {student.needsReview && (
                            <Button size="sm">
                              Grade
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Learning Insights</CardTitle>
                <CardDescription>
                  Key patterns and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">📊 Performance Trend</h4>
                  <p className="text-sm text-blue-700">
                    Student scores have improved by 3% over the past month, indicating effective teaching methods.
                  </p>
                </div>

                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <h4 className="font-medium text-purple-800 mb-2">🎯 Knowledge Gaps</h4>
                  <p className="text-sm text-purple-700">
                    Students struggle most with psychological theories. Consider additional practice materials.
                  </p>
                </div>

                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">⏰ Time Management</h4>
                  <p className="text-sm text-green-700">
                    Most students complete the quiz with time to spare, suggesting appropriate difficulty level.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Action Items</CardTitle>
                <CardDescription>
                  Recommended next steps for improvement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-sm">Review Question 3</p>
                    <p className="text-xs text-gray-600">Low success rate needs attention</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-sm">Grade Short Answers</p>
                    <p className="text-xs text-gray-600">3 responses need manual review</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-sm">Follow up with struggling students</p>
                    <p className="text-xs text-gray-600">2 students scored below 60%</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-sm">Consider bonus material</p>
                    <p className="text-xs text-gray-600">High performers might benefit from extra challenges</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
