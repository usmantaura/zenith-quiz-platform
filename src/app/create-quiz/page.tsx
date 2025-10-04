"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useCollaboration, useMouseTracking, useElementTracking } from "@/contexts/CollaborationContext";
import { CollaboratorCursors } from "@/components/collaboration/CollaboratorCursors";
import { CollaboratorList } from "@/components/collaboration/CollaboratorList";
import { CommentsSystem } from "@/components/collaboration/CommentsSystem";

interface QuizQuestion {
  id: string;
  type: "multiple-choice" | "true-false" | "fill-blank" | "short-answer";
  question: string;
  options?: string[];
  correctAnswer: string | number | boolean;
  points: number;
}

interface QuizSettings {
  timeLimit: number;
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
  showResults: "immediate" | "after-submission" | "manual";
  allowRetakes: boolean;
  requiredToPass: number;
}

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

const defaultSettings: QuizSettings = {
  timeLimit: 30,
  shuffleQuestions: false,
  shuffleAnswers: false,
  showResults: "immediate",
  allowRetakes: true,
  requiredToPass: 70,
};

function CreateQuizContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDescription, setQuizDescription] = useState("");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [settings, setSettings] = useState<QuizSettings>(defaultSettings);
  const [currentQuestion, setCurrentQuestion] = useState<Partial<QuizQuestion>>({
    type: "multiple-choice",
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    points: 1,
  });

  // Collaboration hooks
  const {
    initializeQuizCollaboration,
    broadcastChange,
    isCollaborationEnabled,
    cleanup
  } = useCollaboration();
  const { trackElement } = useElementTracking();

  // Enable mouse tracking for collaboration
  useMouseTracking();

  // New states for advanced features
  const [showCSVDialog, setShowCSVDialog] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);
  const [aiTopic, setAiTopic] = useState("");
  const [aiQuestionCount, setAiQuestionCount] = useState(5);
  const [aiDifficulty, setAiDifficulty] = useState("medium");
  const [aiQuestionTypes, setAiQuestionTypes] = useState<string[]>(["multiple-choice"]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [csvImportError, setCsvImportError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewQuestionIndex, setPreviewQuestionIndex] = useState(0);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, any>>({});

  // Check creator authentication and load quiz data if editing
  useEffect(() => {
    const savedCreator = localStorage.getItem('zenith-current-creator');
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator);
        setCurrentCreator(creator);

        // Check if we're in edit mode
        const editId = searchParams.get('edit');
        if (editId) {
          const allQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');
          const quizToEdit = allQuizzes.find((quiz: any) => quiz.id === editId && quiz.creatorId === creator.id);

          if (quizToEdit) {
            setIsEditMode(true);
            setEditingQuizId(editId);
            setQuizTitle(quizToEdit.title);
            setQuizDescription(quizToEdit.description);
            setQuestions(quizToEdit.questions || []);
            setSettings(quizToEdit.settings || defaultSettings);
          }
        }
      } catch (error) {
        console.error('Error loading current creator:', error);
      }
    }
    setIsLoading(false);
  }, [searchParams]);

  // Initialize collaboration when editing a quiz
  useEffect(() => {
    if (isEditMode && editingQuizId && currentCreator) {
      initializeQuizCollaboration(editingQuizId);
    }

    return () => {
      cleanup();
    };
  }, [isEditMode, editingQuizId, currentCreator]);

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
          You need to be logged in as a creator to create quizzes.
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

  const addQuestion = async () => {
    if (currentQuestion.question?.trim()) {
      const newQuestion: QuizQuestion = {
        id: Date.now().toString(),
        type: currentQuestion.type as QuizQuestion["type"],
        question: currentQuestion.question,
        options: currentQuestion.options,
        correctAnswer: currentQuestion.correctAnswer!,
        points: currentQuestion.points || 1,
      };

      setQuestions(prev => {
        const updated = [...prev, newQuestion];
        // Broadcast change for collaboration
        if (isCollaborationEnabled) {
          broadcastChange(
            'create',
            'question',
            newQuestion.id,
            null,
            newQuestion
          );
        }
        return updated;
      });

      setCurrentQuestion({
        type: "multiple-choice",
        question: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
        points: 1,
      });
    }
  };

  const removeQuestion = async (id: string) => {
    const questionToRemove = questions.find(q => q.id === id);
    setQuestions(prev => {
      const updated = prev.filter(q => q.id !== id);
      // Broadcast change for collaboration
      if (isCollaborationEnabled && questionToRemove) {
        broadcastChange(
          'delete',
          'question',
          id,
          questionToRemove,
          null
        );
      }
      return updated;
    });
  };

  const updateQuestionOption = (index: number, value: string) => {
    const newOptions = [...(currentQuestion.options || [])];
    newOptions[index] = value;
    setCurrentQuestion({ ...currentQuestion, options: newOptions });
  };

  // CSV Import Functions
  const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "text/csv") {
      setCsvFile(file);
      setCsvImportError("");

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text.split('\n').slice(0, 6); // Preview first 6 lines
        const preview = lines.map(line => line.split(',').map(cell => cell.trim().replace(/"/g, '')));
        setCsvPreview(preview);
      };
      reader.readAsText(file);
    } else {
      setCsvImportError("Please select a valid CSV file");
    }
  };

  const importFromCSV = () => {
    if (!csvFile) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());

      // Skip header if present
      const dataLines = lines.slice(1);
      const importedQuestions: QuizQuestion[] = [];

      dataLines.forEach((line, index) => {
        const columns = line.split(',').map(cell => cell.trim().replace(/"/g, ''));

        if (columns.length >= 6) {
          const [type, question, option1, option2, option3, option4, correctAnswer, points] = columns;

          if (type === "multiple-choice" && question && option1 && option2) {
            importedQuestions.push({
              id: `csv-${Date.now()}-${index}`,
              type: "multiple-choice",
              question: question,
              options: [option1, option2, option3 || "", option4 || ""].filter(opt => opt.length > 0),
              correctAnswer: parseInt(correctAnswer) || 0,
              points: parseInt(points) || 1
            });
          } else if (type === "true-false" && question) {
            importedQuestions.push({
              id: `csv-${Date.now()}-${index}`,
              type: "true-false",
              question: question,
              correctAnswer: correctAnswer.toLowerCase() === "true",
              points: parseInt(points) || 1
            });
          }
        }
      });

      setQuestions(prev => [...prev, ...importedQuestions]);
      setShowCSVDialog(false);
      setCsvFile(null);
      setCsvPreview([]);
    };
    reader.readAsText(csvFile);
  };

  // AI Generation Functions
  const generateWithAI = async () => {
    if (!aiTopic.trim()) return;

    setIsGenerating(true);

    // Simulate AI generation with a delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const generatedQuestions: QuizQuestion[] = [];

    // Generate sample questions based on topic
    for (let i = 0; i < aiQuestionCount; i++) {
      if (aiQuestionTypes.includes("multiple-choice")) {
        generatedQuestions.push({
          id: `ai-${Date.now()}-${i}`,
          type: "multiple-choice",
          question: `What is an important concept related to ${aiTopic}? (Question ${i + 1})`,
          options: [
            `Correct answer about ${aiTopic}`,
            `Incorrect option A`,
            `Incorrect option B`,
            `Incorrect option C`
          ],
          correctAnswer: 0,
          points: aiDifficulty === "easy" ? 1 : aiDifficulty === "medium" ? 2 : 3
        });
      } else if (aiQuestionTypes.includes("true-false")) {
        generatedQuestions.push({
          id: `ai-${Date.now()}-${i}`,
          type: "true-false",
          question: `${aiTopic} is an important subject to study. (Question ${i + 1})`,
          correctAnswer: true,
          points: aiDifficulty === "easy" ? 1 : aiDifficulty === "medium" ? 2 : 3
        });
      }

      if (generatedQuestions.length >= aiQuestionCount) break;
    }

    setQuestions(prev => [...prev, ...generatedQuestions]);
    setIsGenerating(false);
    setShowAIDialog(false);
    setAiTopic("");
  };

  const toggleAIQuestionType = (type: string) => {
    setAiQuestionTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const saveQuiz = async (status: "draft" | "published") => {
    if (!currentCreator || !quizTitle.trim() || questions.length === 0) {
      alert("Please fill in all required fields");
      return;
    }

    const isPublishing = status === "published";
    setIsSaving(!isPublishing);
    setIsPublishing(isPublishing);

    try {
      const existingQuizzes = JSON.parse(localStorage.getItem('zenith-quizzes') || '[]');

      if (isEditMode && editingQuizId) {
        // Update existing quiz
        const updatedQuizzes = existingQuizzes.map((quiz: any) => {
          if (quiz.id === editingQuizId) {
            return {
              ...quiz,
              title: quizTitle.trim(),
              description: quizDescription.trim(),
              questions: questions,
              settings: settings,
              status: status,
              lastModified: new Date().toISOString()
            };
          }
          return quiz;
        });
        localStorage.setItem('zenith-quizzes', JSON.stringify(updatedQuizzes));

        alert(`Quiz "${quizTitle}" has been updated successfully!`);
        router.push('/dashboard');
      } else {
        // Create new quiz
        const quiz = {
          id: Date.now().toString(),
          title: quizTitle.trim(),
          description: quizDescription.trim(),
          questions: questions,
          settings: settings,
          status: status,
          creatorId: currentCreator.id,
          creatorName: currentCreator.name,
          creatorInstitution: currentCreator.institution,
          createdAt: new Date().toISOString(),
          lastModified: new Date().toISOString(),
          responses: 0,
          avgScore: 0
        };

        const updatedQuizzes = [...existingQuizzes, quiz];
        localStorage.setItem('zenith-quizzes', JSON.stringify(updatedQuizzes));

        // Update creator's quiz count only for new quizzes
        const creators = JSON.parse(localStorage.getItem('zenith-creators') || '[]');
        const updatedCreators = creators.map((creator: CreatorProfile) =>
          creator.id === currentCreator.id
            ? { ...creator, quizzesCreated: (creator.quizzesCreated || 0) + 1 }
            : creator
        );
        localStorage.setItem('zenith-creators', JSON.stringify(updatedCreators));

        const updatedCurrentCreator = {
          ...currentCreator,
          quizzesCreated: (currentCreator.quizzesCreated || 0) + 1
        };
        localStorage.setItem('zenith-current-creator', JSON.stringify(updatedCurrentCreator));
        setCurrentCreator(updatedCurrentCreator);

        if (status === "published") {
          alert(`Quiz "${quizTitle}" has been published successfully! Students can now take it.`);
          router.push('/dashboard');
        } else {
          alert(`Quiz "${quizTitle}" has been saved as draft.`);
          // Reset form for new quiz
          setQuizTitle("");
          setQuizDescription("");
          setQuestions([]);
          setCurrentQuestion({
            type: "multiple-choice",
            question: "",
            options: ["", "", "", ""],
            correctAnswer: 0,
            points: 1,
          });
        }
      }
    } catch (error) {
      console.error('Error saving quiz:', error);
      alert('Failed to save quiz. Please try again.');
    } finally {
      setIsSaving(false);
      setIsPublishing(false);
    }
  };

  const startPreview = () => {
    if (questions.length === 0) {
      alert("Add some questions before previewing the quiz.");
      return;
    }
    setShowPreview(true);
    setPreviewQuestionIndex(0);
    setPreviewAnswers({});
  };

  const renderPreviewQuestion = () => {
    if (!questions[previewQuestionIndex]) return null;

    const question = questions[previewQuestionIndex];
    const answer = previewAnswers[question.id];

    switch (question.type) {
      case "multiple-choice":
        return (
          <div className="space-y-3">
            {question.options?.map((option, index) => (
              <label key={index} className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name={`preview-${question.id}`}
                  checked={answer === index}
                  onChange={() => setPreviewAnswers(prev => ({...prev, [question.id]: index}))}
                  className="h-4 w-4 text-blue-600"
                />
                <span className="flex-1">{option}</span>
              </label>
            ))}
          </div>
        );

      case "true-false":
        return (
          <div className="space-y-3">
            <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name={`preview-${question.id}`}
                checked={answer === true}
                onChange={() => setPreviewAnswers(prev => ({...prev, [question.id]: true}))}
                className="h-4 w-4 text-blue-600"
              />
              <span className="flex-1">True</span>
            </label>
            <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name={`preview-${question.id}`}
                checked={answer === false}
                onChange={() => setPreviewAnswers(prev => ({...prev, [question.id]: false}))}
                className="h-4 w-4 text-blue-600"
              />
              <span className="flex-1">False</span>
            </label>
          </div>
        );

      case "fill-blank":
        return (
          <Input
            placeholder="Enter your answer here..."
            value={answer || ""}
            onChange={(e) => setPreviewAnswers(prev => ({...prev, [question.id]: e.target.value}))}
            className="text-lg p-4"
          />
        );

      case "short-answer":
        return (
          <Textarea
            placeholder="Enter your detailed answer here..."
            value={answer || ""}
            onChange={(e) => setPreviewAnswers(prev => ({...prev, [question.id]: e.target.value}))}
            className="min-h-32"
          />
        );

      default:
        return null;
    }
  };

  const renderQuestionBuilder = () => {
    switch (currentQuestion.type) {
      case "multiple-choice":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="question">Question</Label>
              <Textarea
                id="question"
                placeholder="Enter your question here..."
                value={currentQuestion.question}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, question: e.target.value })}
                className="mt-1"
                onFocus={() => trackElement('question', 'current')}
              />
            </div>

            <div>
              <Label>Answer Options</Label>
              <div className="space-y-2 mt-2">
                {currentQuestion.options?.map((option, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Checkbox
                      checked={currentQuestion.correctAnswer === index}
                      onCheckedChange={() => setCurrentQuestion({ ...currentQuestion, correctAnswer: index })}
                    />
                    <Input
                      placeholder={`Option ${index + 1}`}
                      value={option}
                      onChange={(e) => updateQuestionOption(index, e.target.value)}
                      className="flex-1"
                      onFocus={() => trackElement('option', `current-${index}`)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "true-false":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="question">Question</Label>
              <Textarea
                id="question"
                placeholder="Enter your true/false question here..."
                value={currentQuestion.question}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, question: e.target.value })}
                className="mt-1"
                onFocus={() => trackElement('question', 'current')}
              />
            </div>

            <div>
              <Label>Correct Answer</Label>
              <div className="flex gap-4 mt-2">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={currentQuestion.correctAnswer === "true"}
                    onCheckedChange={() => setCurrentQuestion({ ...currentQuestion, correctAnswer: "true" })}
                  />
                  <span>True</span>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={currentQuestion.correctAnswer === "false"}
                    onCheckedChange={() => setCurrentQuestion({ ...currentQuestion, correctAnswer: "false" })}
                  />
                  <span>False</span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 relative">
      {/* Collaboration UI */}
      {isCollaborationEnabled && (
        <>
          <CollaboratorCursors />
          <div className="fixed top-4 right-4 z-40">
            <CollaboratorList />
          </div>
        </>
      )}

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Quiz' : 'Create New Quiz'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEditMode ? 'Update your quiz details and questions' : 'Build an engaging assessment for your students'}
          </p>
        </div>
      </div>

      {/* Quiz-level comments */}
      {isCollaborationEnabled && (
        <CommentsSystem className="border-l-4 border-blue-200 pl-4" />
      )}

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="questions">Questions ({questions.length})</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quiz Information</CardTitle>
              <CardDescription>
                Provide basic details about your quiz
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Quiz Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Introduction to Psychology"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  className="mt-1"
                  onFocus={() => trackElement('quiz', 'title')}
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of what this quiz covers..."
                  value={quizDescription}
                  onChange={(e) => setQuizDescription(e.target.value)}
                  className="mt-1"
                  onFocus={() => trackElement('quiz', 'description')}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions" className="space-y-6">
          {/* Question Builder */}
          <Card>
            <CardHeader>
              <CardTitle>Manual Question Creation</CardTitle>
              <CardDescription>
                Create a new question for your quiz
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <Label>Question Type</Label>
                  <Select
                    value={currentQuestion.type}
                    onValueChange={(value: QuizQuestion["type"]) =>
                      setCurrentQuestion({ ...currentQuestion, type: value, options: value === "multiple-choice" ? ["", "", "", ""] : undefined })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                      <SelectItem value="true-false">True/False</SelectItem>
                      <SelectItem value="fill-blank">Fill in the Blank</SelectItem>
                      <SelectItem value="short-answer">Short Answer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Points</Label>
                  <Input
                    type="number"
                    min="1"
                    value={currentQuestion.points}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, points: parseInt(e.target.value) || 1 })}
                    className="mt-1 w-20"
                  />
                </div>
              </div>

              {renderQuestionBuilder()}

              <div className="flex justify-end">
                <Button onClick={addQuestion} disabled={!currentQuestion.question?.trim()}>
                  Add Question
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Questions List */}
          {questions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Quiz Questions</CardTitle>
                <CardDescription>
                  Review and manage your questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {questions.map((question, index) => (
                    <div
                      key={question.id}
                      className="border rounded-lg p-4 space-y-3 relative"
                      onFocus={() => trackElement('question', question.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge variant="outline">Question {index + 1}</Badge>
                            <Badge>{question.type.replace("-", " ")}</Badge>
                            <Badge variant="secondary">{question.points} pts</Badge>
                          </div>
                          <p className="text-gray-900 font-medium">{question.question}</p>

                          {question.type === "multiple-choice" && (
                            <div className="mt-2 space-y-1">
                              {question.options?.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center gap-2 text-sm">
                                  <span className={`w-4 h-4 rounded-full border-2 ${
                                    question.correctAnswer === optIndex ? "bg-green-500 border-green-500" : "border-gray-300"
                                  }`} />
                                  <span className={question.correctAnswer === optIndex ? "font-medium text-green-700" : "text-gray-600"}>
                                    {option}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {question.type === "true-false" && (
                            <p className="text-sm text-green-700 font-medium mt-2">
                              Correct Answer: {question.correctAnswer}
                            </p>
                          )}
                        </div>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => removeQuestion(question.id)}
                        >
                          Remove
                        </Button>
                      </div>

                      {/* Question-level comments */}
                      {isCollaborationEnabled && (
                        <CommentsSystem
                          questionId={question.id}
                          className="mt-3 pt-3 border-t"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quiz Settings</CardTitle>
              <CardDescription>
                Configure how your quiz behaves and appears to students
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="time-limit">Time Limit (minutes)</Label>
                  <Input
                    id="time-limit"
                    type="number"
                    min="1"
                    value={settings.timeLimit}
                    onChange={(e) => setSettings({ ...settings, timeLimit: parseInt(e.target.value) || 30 })}
                    className="mt-1"
                    onFocus={() => trackElement('settings', 'timeLimit')}
                  />
                </div>

                <div>
                  <Label htmlFor="pass-score">Required Score to Pass (%)</Label>
                  <Input
                    id="pass-score"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.requiredToPass}
                    onChange={(e) => setSettings({ ...settings, requiredToPass: parseInt(e.target.value) || 70 })}
                    className="mt-1"
                    onFocus={() => trackElement('settings', 'requiredToPass')}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-end">
        <Button
          variant="ghost"
          onClick={startPreview}
          disabled={questions.length === 0}
        >
          Preview Quiz
        </Button>
        <Button
          variant="outline"
          onClick={() => saveQuiz("draft")}
          disabled={!quizTitle.trim() || questions.length === 0 || isSaving || isPublishing}
        >
          {isSaving ? "Saving..." : "Save as Draft"}
        </Button>
        <Button
          onClick={() => saveQuiz("published")}
          disabled={!quizTitle.trim() || questions.length === 0 || isSaving || isPublishing}
        >
          {isPublishing ? (isEditMode ? "Updating..." : "Publishing...") : (isEditMode ? "Update Quiz" : "Publish Quiz")}
        </Button>
      </div>
    </div>
  );
}

export default function CreateQuizPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto text-center space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Loading...</h1>
    </div>}>
      <CreateQuizContent />
    </Suspense>
  );
}
