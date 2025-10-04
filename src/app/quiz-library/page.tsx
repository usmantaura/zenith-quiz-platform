"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

interface CreatorProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  institution: string;
  department: string;
  title: string;
  bio: string;
  createdAt: string;
  lastActive: string;
  quizzesCreated: number;
}

interface SharedQuiz {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  questions: number;
  estimatedTime: string;
  creator: {
    name: string;
    institution: string;
    title: string;
  };
  sharedAt: string;
  downloads: number;
  rating: number;
  reviews: number;
  isPublic: boolean;
  tags: string[];
}

// Sample shared quizzes
const sampleSharedQuizzes: SharedQuiz[] = [
  {
    id: "shared-1",
    title: "Introduction to Psychology Fundamentals",
    description: "Comprehensive overview of basic psychological concepts, theories, and research methods",
    category: "Psychology",
    difficulty: "Beginner",
    questions: 25,
    estimatedTime: "30-40 minutes",
    creator: {
      name: "Dr. Sarah Chen",
      institution: "Stanford University",
      title: "Professor"
    },
    sharedAt: "2024-01-15",
    downloads: 156,
    rating: 4.8,
    reviews: 24,
    isPublic: true,
    tags: ["Psychology", "Fundamentals", "Theory", "Research Methods"]
  },
  {
    id: "shared-2",
    title: "Calculus I: Limits and Derivatives",
    description: "Essential calculus concepts including limits, continuity, and basic differentiation",
    category: "Mathematics",
    difficulty: "Intermediate",
    questions: 20,
    estimatedTime: "45-60 minutes",
    creator: {
      name: "Prof. Michael Rodriguez",
      institution: "MIT",
      title: "Associate Professor"
    },
    sharedAt: "2024-01-12",
    downloads: 89,
    rating: 4.6,
    reviews: 18,
    isPublic: true,
    tags: ["Calculus", "Limits", "Derivatives", "Mathematics"]
  },
  {
    id: "shared-3",
    title: "English Literature: Shakespeare Analysis",
    description: "Deep dive into Shakespeare's major works with focus on themes and literary devices",
    category: "Literature",
    difficulty: "Advanced",
    questions: 15,
    estimatedTime: "35-45 minutes",
    creator: {
      name: "Dr. Emily Watson",
      institution: "Oxford University",
      title: "Professor"
    },
    sharedAt: "2024-01-10",
    downloads: 73,
    rating: 4.9,
    reviews: 12,
    isPublic: true,
    tags: ["Shakespeare", "Literature", "Analysis", "Themes"]
  },
  {
    id: "shared-4",
    title: "Biology: Cell Structure and Function",
    description: "Detailed exploration of cellular biology including organelles and cellular processes",
    category: "Biology",
    difficulty: "Intermediate",
    questions: 30,
    estimatedTime: "40-50 minutes",
    creator: {
      name: "Dr. James Kim",
      institution: "Harvard University",
      title: "Assistant Professor"
    },
    sharedAt: "2024-01-08",
    downloads: 124,
    rating: 4.7,
    reviews: 31,
    isPublic: true,
    tags: ["Biology", "Cell Biology", "Organelles", "Function"]
  }
];

export default function QuizLibraryPage() {
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [selectedQuizForShare, setSelectedQuizForShare] = useState<SharedQuiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load current creator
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

  const categories = ["all", "Psychology", "Mathematics", "Literature", "Biology", "Physics", "Chemistry", "History"];
  const difficulties = ["all", "Beginner", "Intermediate", "Advanced"];

  const filteredQuizzes = sampleSharedQuizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || quiz.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "all" || quiz.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const handleCloneQuiz = (quiz: SharedQuiz) => {
    // Simulate cloning a quiz to the user's collection
    const clonedQuiz = {
      ...quiz,
      id: `cloned-${Date.now()}`,
      creator: currentCreator ? {
        name: currentCreator.name,
        institution: currentCreator.institution,
        title: currentCreator.title
      } : quiz.creator
    };

    // In a real app, this would save to backend
    console.log('Cloning quiz:', clonedQuiz);
    alert(`Quiz "${quiz.title}" has been cloned to your collection!`);
  };

  const handleShareQuiz = () => {
    if (!shareEmail.trim()) {
      alert('Please enter an email address');
      return;
    }

    // Simulate sending quiz share
    console.log('Sharing quiz:', selectedQuizForShare, 'to:', shareEmail, 'message:', shareMessage);
    alert(`Quiz shared with ${shareEmail}!`);

    setShowShareDialog(false);
    setShareEmail("");
    setShareMessage("");
    setSelectedQuizForShare(null);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "bg-green-100 text-green-800";
      case "Intermediate": return "bg-yellow-100 text-yellow-800";
      case "Advanced": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"}>
        ★
      </span>
    ));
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
          You need to be logged in as a creator to access the quiz library.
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
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Library</h1>
          <p className="text-gray-600 mt-2">Discover and share high-quality quizzes with educators worldwide</p>
        </div>
        <Link href="/share-quiz">
          <Button size="lg" className="px-6">
            Share Your Quiz
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Find the Perfect Quiz</CardTitle>
          <CardDescription>
            Search and filter through our collection of educator-created assessments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search quizzes, topics, tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category === "all" ? "All Categories" : category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Difficulty</Label>
              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {difficulties.map(difficulty => (
                    <SelectItem key={difficulty} value={difficulty}>
                      {difficulty === "all" ? "All Levels" : difficulty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                  setSelectedDifficulty("all");
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredQuizzes.length} quiz{filteredQuizzes.length !== 1 ? 'es' : ''} found
          </h2>
          {(searchTerm || selectedCategory !== "all" || selectedDifficulty !== "all") && (
            <p className="text-sm text-gray-500">
              Showing filtered results
            </p>
          )}
        </div>
      </div>

      {/* Quiz Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredQuizzes.map((quiz) => (
          <Card key={quiz.id} className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start mb-2">
                <Badge className={getDifficultyColor(quiz.difficulty)}>
                  {quiz.difficulty}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <span className="flex">{renderStars(quiz.rating)}</span>
                  <span>({quiz.reviews})</span>
                </div>
              </div>
              <CardTitle className="text-lg leading-tight">{quiz.title}</CardTitle>
              <CardDescription className="text-sm leading-relaxed">
                {quiz.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Questions:</span>
                  <span className="ml-2">{quiz.questions}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Time:</span>
                  <span className="ml-2">{quiz.estimatedTime}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Category:</span>
                  <span className="ml-2">{quiz.category}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Downloads:</span>
                  <span className="ml-2">{quiz.downloads}</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Creator:</p>
                <div className="text-sm text-gray-600">
                  <p>{quiz.creator.title} {quiz.creator.name}</p>
                  <p>{quiz.creator.institution}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {quiz.tags.slice(0, 3).map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {quiz.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{quiz.tags.length - 3} more
                  </Badge>
                )}
              </div>

              <Separator />

              <div className="flex gap-2">
                <Button
                  onClick={() => handleCloneQuiz(quiz)}
                  className="flex-1"
                  size="sm"
                >
                  Clone Quiz
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedQuizForShare(quiz);
                    setShowShareDialog(true);
                  }}
                  size="sm"
                >
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredQuizzes.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-400 text-2xl">🔍</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search criteria or browse different categories
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSelectedDifficulty("all");
              }}
            >
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share Quiz with Colleague</DialogTitle>
            <DialogDescription>
              Share "{selectedQuizForShare?.title}" with another educator
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="share-email">Colleague's Email</Label>
              <Input
                id="share-email"
                type="email"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                placeholder="colleague@university.edu"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="share-message">Personal Message (Optional)</Label>
              <Input
                id="share-message"
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
                placeholder="I thought you might find this quiz useful..."
                className="mt-1"
              />
            </div>

            <div className="flex gap-3">
              <Button onClick={handleShareQuiz} className="flex-1">
                Send Share Invitation
              </Button>
              <Button variant="outline" onClick={() => setShowShareDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
