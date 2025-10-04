"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock student results data
const mockResults = [
  {
    id: 1,
    quizTitle: "Introduction to Psychology",
    score: 85,
    totalPoints: 10,
    earnedPoints: 8.5,
    timeSpent: 18,
    completedAt: "2024-01-20 14:30",
    status: "passed",
    attempts: 1,
    feedback: "Excellent understanding of basic concepts. Review cognitive theories for improvement."
  },
  {
    id: 2,
    quizTitle: "Research Methods in Psychology",
    score: 72,
    totalPoints: 15,
    earnedPoints: 10.8,
    timeSpent: 25,
    completedAt: "2024-01-18 16:45",
    status: "passed",
    attempts: 2,
    feedback: "Good grasp of statistical concepts. Practice more with research design questions."
  },
  {
    id: 3,
    quizTitle: "Cognitive Psychology Midterm",
    score: 92,
    totalPoints: 20,
    earnedPoints: 18.4,
    timeSpent: 35,
    completedAt: "2024-01-15 10:20",
    status: "passed",
    attempts: 1,
    feedback: "Outstanding performance! Shows deep understanding of cognitive processes."
  },
  {
    id: 4,
    quizTitle: "Behavioral Psychology Quiz",
    score: 65,
    totalPoints: 12,
    earnedPoints: 7.8,
    timeSpent: 20,
    completedAt: "2024-01-12 14:15",
    status: "needs improvement",
    attempts: 1,
    feedback: "Review conditioning principles and practice application examples."
  },
];

export default function MyResultsPage() {
  const averageScore = Math.round(mockResults.reduce((sum, result) => sum + result.score, 0) / mockResults.length);
  const totalQuizzes = mockResults.length;
  const passedQuizzes = mockResults.filter(r => r.status === "passed").length;
  const totalTimeSpent = mockResults.reduce((sum, result) => sum + result.timeSpent, 0);

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600";
    if (score >= 70) return "text-blue-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "passed":
        return <Badge className="bg-green-100 text-green-800 border-green-300">Passed</Badge>;
      case "needs improvement":
        return <Badge variant="destructive">Needs Improvement</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Results</h1>
        <p className="text-gray-600 mt-2">Track your learning progress and performance, Ben</p>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(averageScore)}`}>
              {averageScore}%
            </div>
            <p className="text-xs text-gray-500 mt-1">Across {totalQuizzes} quizzes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Quizzes Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{totalQuizzes}</div>
            <p className="text-xs text-gray-500 mt-1">{passedQuizzes} passed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Study Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{totalTimeSpent}m</div>
            <p className="text-xs text-gray-500 mt-1">Time spent learning</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Pass Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {Math.round((passedQuizzes / totalQuizzes) * 100)}%
            </div>
            <p className="text-xs text-gray-500 mt-1">Success rate</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recent" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recent">Recent Results</TabsTrigger>
          <TabsTrigger value="performance">Performance Trends</TabsTrigger>
          <TabsTrigger value="feedback">Feedback & Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="recent" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quiz Results</CardTitle>
              <CardDescription>
                Your performance across all completed quizzes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quiz</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockResults.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-gray-900">{result.quizTitle}</p>
                          <p className="text-sm text-gray-500">
                            {result.earnedPoints}/{result.totalPoints} points
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-medium text-lg ${getScoreColor(result.score)}`}>
                          {result.score}%
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {result.timeSpent}m
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {new Date(result.completedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(result.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            Review
                          </Button>
                          {result.status === "needs improvement" && (
                            <Button size="sm">
                              Retake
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

        <TabsContent value="performance" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
                <CardDescription>
                  Your performance across different score ranges
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">90-100%</span>
                  <div className="flex-1 mx-4">
                    <Progress value={25} className="h-2" />
                  </div>
                  <span className="text-sm font-medium">1 quiz</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">80-89%</span>
                  <div className="flex-1 mx-4">
                    <Progress value={25} className="h-2" />
                  </div>
                  <span className="text-sm font-medium">1 quiz</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">70-79%</span>
                  <div className="flex-1 mx-4">
                    <Progress value={25} className="h-2" />
                  </div>
                  <span className="text-sm font-medium">1 quiz</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">60-69%</span>
                  <div className="flex-1 mx-4">
                    <Progress value={25} className="h-2" />
                  </div>
                  <span className="text-sm font-medium">1 quiz</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Learning Progress</CardTitle>
                <CardDescription>
                  Your improvement over time
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">+8%</div>
                  <p className="text-sm text-gray-600">Average improvement over last 4 quizzes</p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Strongest Subject:</span>
                    <span className="font-medium text-green-600">Cognitive Psychology</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Needs Attention:</span>
                    <span className="font-medium text-yellow-600">Behavioral Psychology</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Study Streak:</span>
                    <span className="font-medium text-blue-600">7 days</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="feedback" className="space-y-6">
          <div className="grid gap-6">
            {mockResults.map((result) => (
              <Card key={result.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{result.quizTitle}</CardTitle>
                      <CardDescription>
                        Score: {result.score}% • {new Date(result.completedAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    {getStatusBadge(result.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Instructor Feedback:</h4>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {result.feedback}
                      </p>
                    </div>

                    {result.score < 70 && (
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <h5 className="font-medium text-yellow-800 mb-1">💡 Recommended Actions:</h5>
                        <ul className="text-sm text-yellow-700 space-y-1">
                          <li>• Review the topic materials again</li>
                          <li>• Practice with additional examples</li>
                          <li>• Schedule office hours with instructor</li>
                          <li>• Consider retaking the quiz</li>
                        </ul>
                      </div>
                    )}

                    {result.score >= 85 && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <h5 className="font-medium text-green-800 mb-1">🎉 Great Job!</h5>
                        <p className="text-sm text-green-700">
                          You demonstrated excellent understanding. Consider exploring advanced topics in this area.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Study Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle>Personalized Study Suggestions</CardTitle>
          <CardDescription>
            Based on your performance, here are some recommendations to improve your learning
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">📚 Focus Areas</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Behavioral conditioning principles</li>
                <li>• Research methodology applications</li>
                <li>• Statistical analysis interpretation</li>
              </ul>
            </div>

            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-800 mb-2">🎯 Strengths</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Cognitive psychology concepts</li>
                <li>• Basic psychological theories</li>
                <li>• Time management during quizzes</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
