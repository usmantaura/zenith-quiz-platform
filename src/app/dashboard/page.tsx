"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { databaseService } from "@/lib/database";
import { DataMigrationService } from "@/lib/migration";

// Sample quizzes for fallback/demo
const sampleQuizzes = [
  {
    id: "1",
    title: "Introduction to Psychology",
    description: "Basic concepts and theories in psychology",
    questions: 5,
    responses: 12,
    avgScore: 78,
    status: "published",
    created: "2024-01-15",
    lastActivity: "2 hours ago"
  },
  {
    id: "2",
    title: "Basic Math Skills",
    description: "Fundamental mathematics concepts",
    questions: 5,
    responses: 8,
    avgScore: 85,
    status: "published",
    created: "2024-01-10",
    lastActivity: "1 day ago"
  }
];

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions?: Array<{id: string; question: string; type: string}> | number;
  responses?: number;
  avgScore?: number;
  status: string;
  created?: string;
  createdAt?: string;
  lastModified?: string;
  lastActivity?: string;
  total_questions?: number;
  responses_count?: number;
  average_score?: number | null;
}

export default function DashboardPage() {
  const { user, profile, isLoading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTab, setSelectedTab] = useState("all");
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [selectedQuizForShare, setSelectedQuizForShare] = useState<any>(null);
  const [selectedQuizIds, setSelectedQuizIds] = useState<string[]>([]);
  const [isBulkOperating, setIsBulkOperating] = useState(false);
  const [showMigrationDialog, setShowMigrationDialog] = useState(false);
  const [migrationStatus, setMigrationStatus] = useState<{
    needsMigration: boolean;
    localQuizCount: number;
    dbQuizCount: number;
  }>({ needsMigration: false, localQuizCount: 0, dbQuizCount: 0 });
  const [isMigrating, setIsMigrating] = useState(false);

  const migrationService = new DataMigrationService();

  // Load quizzes from database or localStorage
  const loadQuizzes = async () => {
    setIsLoading(true);
    try {
      if (user) {
        // Try to load from database first
        const { data: dbQuizzes, error } = await databaseService.getQuizzesByCreator(user.id);

        if (!error && dbQuizzes) {
          setQuizzes(dbQuizzes.map(quiz => ({
            ...quiz,
            questions: quiz.total_questions || 0,
            responses: quiz.responses_count || 0,
            avgScore: quiz.average_score || 0,
            lastActivity: formatLastActivity(quiz.updated_at)
          })));

          // Check if migration is needed
          const migrationCheck = await migrationService.checkMigrationStatus(user.id);
          setMigrationStatus(migrationCheck);
          if (migrationCheck.needsMigration) {
            setShowMigrationDialog(true);
          }
        } else {
          // Fallback to localStorage
          console.log('Database not available, using localStorage');
          loadFromLocalStorage();
        }
      } else if (profile) {
        // User logged in via localStorage, load from localStorage
        loadFromLocalStorage();
      } else {
        // No user, show sample quizzes
        setQuizzes(sampleQuizzes);
      }
    } catch (error) {
      console.error('Error loading quizzes:', error);
      loadFromLocalStorage();
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromLocalStorage = () => {
    try {
      const currentCreator = profile || (user ? { id: user.id } : null);
      if (currentCreator) {
        const allQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');
        const creatorQuizzes = allQuizzes.filter((quiz: any) => quiz.creatorId === currentCreator.id);

        if (creatorQuizzes.length === 0) {
          setQuizzes(sampleQuizzes);
        } else {
          setQuizzes(creatorQuizzes);
        }
      } else {
        setQuizzes(sampleQuizzes);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setQuizzes(sampleQuizzes);
    }
  };

  const formatLastActivity = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const handleMigration = async () => {
    if (!user) return;

    setIsMigrating(true);
    try {
      const result = await migrationService.migrateLocalStorageData(user.id);
      if (result.success) {
        alert(`Migration successful! ${result.message}`);
        setShowMigrationDialog(false);
        await loadQuizzes(); // Reload from database
      } else {
        alert(`Migration failed: ${result.message}`);
      }
    } catch (error) {
      alert('Migration failed. Please try again.');
    } finally {
      setIsMigrating(false);
    }
  };

  const duplicateQuiz = async (quiz: Quiz) => {
    const currentCreator = user || profile;
    if (!currentCreator) return;

    try {
      if (user) {
        // Use database service
        const { data, error } = await databaseService.duplicateQuiz(quiz.id, user.id);
        if (error) {
          alert(`Failed to duplicate quiz: ${error}`);
          return;
        }
        alert(`Quiz "${quiz.title}" has been duplicated successfully!`);
        await loadQuizzes();
      } else {
        // Use localStorage
        const duplicatedQuiz = {
          ...quiz,
          id: Date.now().toString(),
          title: `${quiz.title} (Copy)`,
          status: "draft",
          responses: 0,
          avgScore: 0,
          createdAt: new Date().toISOString(),
          lastModified: new Date().toISOString(),
          creatorId: currentCreator.id,
          creatorName: profile?.name || 'Creator',
          creatorInstitution: profile?.institution || ''
        };

        const existingQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');
        const updatedQuizzes = [...existingQuizzes, duplicatedQuiz];
        localStorage.setItem('zenith-quizzes', JSON.stringify(updatedQuizzes));

        setQuizzes(prev => [...prev, duplicatedQuiz]);
        alert(`Quiz "${quiz.title}" has been duplicated successfully!`);
      }
    } catch (error) {
      console.error('Error duplicating quiz:', error);
      alert('Failed to duplicate quiz. Please try again.');
    }
  };

  const getQuizShareUrl = (quizId: string) => {
    return `${window.location.origin}/quiz/${quizId}`;
  };

  const copyShareUrl = (quiz: Quiz) => {
    const shareUrl = getQuizShareUrl(quiz.id);
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert(`Quiz link copied to clipboard!\n\nShare this URL with your students:\n${shareUrl}`);
    }).catch(() => {
      setSelectedQuizForShare(quiz);
      setShowShareDialog(true);
    });
  };

  const toggleQuizSelection = (quizId: string) => {
    setSelectedQuizIds(prev =>
      prev.includes(quizId)
        ? prev.filter(id => id !== quizId)
        : [...prev, quizId]
    );
  };

  const selectAllQuizzes = () => {
    setSelectedQuizIds(filteredQuizzes.map(quiz => quiz.id));
  };

  const clearSelection = () => {
    setSelectedQuizIds([]);
  };

  const bulkPublish = async () => {
    if (selectedQuizIds.length === 0) return;

    setIsBulkOperating(true);
    try {
      if (user) {
        // Use database service
        const { error } = await databaseService.bulkUpdateQuizStatus(selectedQuizIds, 'published');
        if (error) {
          alert(`Failed to publish quizzes: ${error}`);
          return;
        }
        await loadQuizzes();
      } else {
        // Use localStorage
        const existingQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');
        const updatedQuizzes = existingQuizzes.map((quiz: any) =>
          selectedQuizIds.includes(quiz.id)
            ? { ...quiz, status: 'published', lastModified: new Date().toISOString() }
            : quiz
        );
        localStorage.setItem('zenith-quizzes', JSON.stringify(updatedQuizzes));

        setQuizzes(prev => prev.map(quiz =>
          selectedQuizIds.includes(quiz.id)
            ? { ...quiz, status: 'published' }
            : quiz
        ));
      }

      alert(`${selectedQuizIds.length} quiz(es) published successfully!`);
      clearSelection();
    } catch (error) {
      alert('Failed to publish quizzes. Please try again.');
    } finally {
      setIsBulkOperating(false);
    }
  };

  const bulkUnpublish = async () => {
    if (selectedQuizIds.length === 0) return;

    setIsBulkOperating(true);
    try {
      if (user) {
        // Use database service
        const { error } = await databaseService.bulkUpdateQuizStatus(selectedQuizIds, 'draft');
        if (error) {
          alert(`Failed to unpublish quizzes: ${error}`);
          return;
        }
        await loadQuizzes();
      } else {
        // Use localStorage
        const existingQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');
        const updatedQuizzes = existingQuizzes.map((quiz: any) =>
          selectedQuizIds.includes(quiz.id)
            ? { ...quiz, status: 'draft', lastModified: new Date().toISOString() }
            : quiz
        );
        localStorage.setItem('zenith-quizzes', JSON.stringify(updatedQuizzes));

        setQuizzes(prev => prev.map(quiz =>
          selectedQuizIds.includes(quiz.id)
            ? { ...quiz, status: 'draft' }
            : quiz
        ));
      }

      alert(`${selectedQuizIds.length} quiz(es) unpublished successfully!`);
      clearSelection();
    } catch (error) {
      alert('Failed to unpublish quizzes. Please try again.');
    } finally {
      setIsBulkOperating(false);
    }
  };

  const bulkDelete = async () => {
    if (selectedQuizIds.length === 0) return;

    const confirmDelete = confirm(`Are you sure you want to delete ${selectedQuizIds.length} quiz(es)? This action cannot be undone.`);
    if (!confirmDelete) return;

    setIsBulkOperating(true);
    try {
      if (user) {
        // Use database service - delete one by one
        for (const quizId of selectedQuizIds) {
          await databaseService.deleteQuiz(quizId);
        }
        await loadQuizzes();
      } else {
        // Use localStorage
        const existingQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');
        const updatedQuizzes = existingQuizzes.filter((quiz: any) => !selectedQuizIds.includes(quiz.id));
        localStorage.setItem('zenith-quizzes', JSON.stringify(updatedQuizzes));

        setQuizzes(prev => prev.filter(quiz => !selectedQuizIds.includes(quiz.id)));
      }

      alert(`${selectedQuizIds.length} quiz(es) deleted successfully!`);
      clearSelection();
    } catch (error) {
      alert('Failed to delete quizzes. Please try again.');
    } finally {
      setIsBulkOperating(false);
    }
  };

  // Load data on component mount and when auth changes
  useEffect(() => {
    if (!authLoading) {
      loadQuizzes();
    }
  }, [user, profile, authLoading]);

  // Show loading state
  if (authLoading || isLoading) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Loading...</h1>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user && !profile) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-blue-600 text-2xl">👨‍🏫</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Creator Login Required</h1>
        <p className="text-gray-600">
          You need to be logged in as a creator to access the dashboard.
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

  const currentCreator = profile || (user ? { name: 'Creator', title: 'Educator', institution: 'Institution' } : null);

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = selectedTab === "all" || quiz.status === selectedTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Creator Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {currentCreator?.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs">
              {currentCreator?.title}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {currentCreator?.institution}
            </Badge>
            {user && (
              <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                Database Connected
              </Badge>
            )}
            {!user && profile && (
              <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700">
                Local Storage
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard-settings">
            <Button variant="outline" size="lg" className="px-6">
              Customize Dashboard
            </Button>
          </Link>
          <Link href="/create-quiz">
            <Button size="lg" className="px-6">
              + Create New Quiz
            </Button>
          </Link>
        </div>
      </div>

      {/* Migration Alert */}
      {!user && profile && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertDescription className="text-blue-800">
            <div className="flex items-center justify-between">
              <span>
                You're currently using local storage. Create a Zenith account to sync your data across devices and access advanced features.
              </span>
              <Link href="/creator-register">
                <Button size="sm" className="ml-4">
                  Create Account
                </Button>
              </Link>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Beginner Guide */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">🚀 New to Creating Quizzes? Start Here!</CardTitle>
          <CardDescription className="text-blue-700">
            Get started with these simple steps
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">1. Try Sample Quizzes</h4>
              <p className="text-sm text-blue-700 mb-3">
                Test the sample quizzes below to see how they work
              </p>
              <Link href="/student-login">
                <Button variant="outline" size="sm" className="w-full">
                  Try Sample Quiz
                </Button>
              </Link>
            </div>

            <div className="p-4 bg-white rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">2. Create Your First Quiz</h4>
              <p className="text-sm text-blue-700 mb-3">
                Use our easy quiz builder to create your own assessment
              </p>
              <Link href="/create-quiz">
                <Button variant="outline" size="sm" className="w-full">
                  Create Quiz
                </Button>
              </Link>
            </div>

            <div className="p-4 bg-white rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">3. View Analytics</h4>
              <p className="text-sm text-blue-700 mb-3">
                See how students perform on your quizzes
              </p>
              <Link href="/analytics">
                <Button variant="outline" size="sm" className="w-full">
                  View Analytics
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{quizzes.length}</div>
            <p className="text-xs text-gray-500 mt-1">
              {quizzes.filter(q => q.status === "published").length} published, {quizzes.filter(q => q.status === "draft").length} draft
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {quizzes.reduce((sum, quiz) => sum + (quiz.responses || quiz.responses_count || 0), 0)}
            </div>
            <p className="text-xs text-green-600 mt-1">+3 this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {quizzes.filter(q => (q.avgScore || q.average_score || 0) > 0).length > 0
                ? Math.round(quizzes.filter(q => (q.avgScore || q.average_score || 0) > 0).reduce((sum, quiz) => sum + (quiz.avgScore || quiz.average_score || 0), 0) / quizzes.filter(q => (q.avgScore || q.average_score || 0) > 0).length)
                : 0}%
            </div>
            <p className="text-xs text-green-600 mt-1">Good performance!</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Active Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {quizzes.filter(q => q.status === "published").length}
            </div>
            <p className="text-xs text-gray-500 mt-1">Ready for students</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <Input
          placeholder="Search quizzes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />

        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="all">All Quizzes</TabsTrigger>
            <TabsTrigger value="published">Published</TabsTrigger>
            <TabsTrigger value="draft">Drafts</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Bulk Actions */}
      {selectedQuizIds.length > 0 && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">
                  {selectedQuizIds.length} quiz{selectedQuizIds.length !== 1 ? 'es' : ''} selected
                </span>
                <Button variant="outline" size="sm" onClick={clearSelection}>
                  Clear Selection
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={bulkPublish}
                  disabled={isBulkOperating}
                >
                  {isBulkOperating ? "Processing..." : "Publish Selected"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={bulkUnpublish}
                  disabled={isBulkOperating}
                >
                  Unpublish Selected
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={bulkDelete}
                  disabled={isBulkOperating}
                >
                  Delete Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quiz Table */}
      <Card>
        <CardHeader>
          <CardTitle>Your Quizzes</CardTitle>
          <CardDescription>
            Manage and track performance of all your assessments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedQuizIds.length === filteredQuizzes.length && filteredQuizzes.length > 0}
                    onCheckedChange={(checked: boolean) => {
                      if (checked) {
                        selectAllQuizzes();
                      } else {
                        clearSelection();
                      }
                    }}
                  />
                </TableHead>
                <TableHead>Quiz Title</TableHead>
                <TableHead>Questions</TableHead>
                <TableHead>Responses</TableHead>
                <TableHead>Avg Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredQuizzes.map((quiz) => (
                <TableRow key={quiz.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedQuizIds.includes(quiz.id)}
                      onCheckedChange={() => toggleQuizSelection(quiz.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-gray-900">{quiz.title}</div>
                      <div className="text-sm text-gray-500">{quiz.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>{Array.isArray(quiz.questions) ? quiz.questions.length : quiz.questions || quiz.total_questions || 0}</TableCell>
                  <TableCell>{quiz.responses || quiz.responses_count || 0}</TableCell>
                  <TableCell>
                    {(quiz.avgScore || quiz.average_score || 0) > 0 ? `${Math.round(quiz.avgScore || quiz.average_score || 0)}%` : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={quiz.status === "published" ? "default" : "secondary"}
                    >
                      {quiz.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {quiz.lastActivity || (quiz.lastModified || quiz.createdAt || quiz.created ? formatLastActivity(quiz.lastModified || quiz.createdAt || quiz.created || '') : 'Recently')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      <Link href={`/create-quiz?edit=${quiz.id}`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => duplicateQuiz(quiz)}
                      >
                        Duplicate
                      </Button>
                      {quiz.status === "published" ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyShareUrl(quiz)}
                            title="Share quiz link"
                          >
                            Share
                          </Button>
                          <Link href={`/quiz/${quiz.id}`}>
                            <Button variant="outline" size="sm">
                              Take
                            </Button>
                          </Link>
                          <Link href={`/analytics`}>
                            <Button variant="ghost" size="sm">
                              Analytics
                            </Button>
                          </Link>
                        </>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Quick 5-Question Quiz</CardTitle>
            <CardDescription>
              Create a simple quiz in under 5 minutes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/create-quiz">
              <Button variant="outline" className="w-full">
                Start Quick Quiz
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Test Student Experience</CardTitle>
            <CardDescription>
              Take a quiz as a student to see how it feels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/student-login">
              <Button variant="outline" className="w-full">
                Switch to Student Mode
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg">View Sample Analytics</CardTitle>
            <CardDescription>
              See what detailed performance data looks like
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/analytics">
              <Button variant="outline" className="w-full">
                Explore Analytics
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Tips for Beginners */}
      <Card>
        <CardHeader>
          <CardTitle>💡 Tips for Creating Great Quizzes</CardTitle>
          <CardDescription>
            Best practices to help your students succeed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Question Writing Tips:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Keep questions clear and concise</li>
                <li>• Avoid trick questions or confusing wording</li>
                <li>• Test one concept per question</li>
                <li>• Provide helpful feedback for wrong answers</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Quiz Design Tips:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Start with easier questions to build confidence</li>
                <li>• Give reasonable time limits (not too rushed)</li>
                <li>• Mix different question types for variety</li>
                <li>• Allow students to review their answers</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Migration Dialog */}
      <Dialog open={showMigrationDialog} onOpenChange={setShowMigrationDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Migrate Your Data</DialogTitle>
            <DialogDescription>
              We found {migrationStatus.localQuizCount} quiz{migrationStatus.localQuizCount !== 1 ? 'es' : ''} in your local storage that can be migrated to your account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">🔄 Migration Benefits</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Sync across devices</li>
                <li>• Never lose your data</li>
                <li>• Access to advanced features</li>
                <li>• Better collaboration tools</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleMigration}
                disabled={isMigrating}
                className="flex-1"
              >
                {isMigrating ? "Migrating..." : `Migrate ${migrationStatus.localQuizCount} Quiz${migrationStatus.localQuizCount !== 1 ? 'es' : ''}`}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowMigrationDialog(false)}
                disabled={isMigrating}
              >
                Later
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share Quiz</DialogTitle>
            <DialogDescription>
              Share "{selectedQuizForShare?.title}" with your students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Quiz Link</label>
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={selectedQuizForShare ? getQuizShareUrl(selectedQuizForShare.id) : ''}
                  readOnly
                  className="flex-1 px-3 py-2 border rounded-md bg-gray-50 text-sm"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (selectedQuizForShare) {
                      navigator.clipboard.writeText(getQuizShareUrl(selectedQuizForShare.id));
                      alert('Link copied to clipboard!');
                    }
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">📋 Instructions for Students</h4>
              <ol className="text-sm text-blue-700 space-y-1">
                <li>1. Share the link above with your students</li>
                <li>2. Students click the link to access the quiz</li>
                <li>3. They enter their name and student ID</li>
                <li>4. Students complete the quiz at their own pace</li>
                <li>5. View results in your Analytics dashboard</li>
              </ol>
            </div>

            <Button onClick={() => setShowShareDialog(false)} className="w-full">
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
