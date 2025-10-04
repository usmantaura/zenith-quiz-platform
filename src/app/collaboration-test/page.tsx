"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollaboration, useMouseTracking, useElementTracking } from "@/contexts/CollaborationContext";
import { CollaboratorCursors } from "@/components/collaboration/CollaboratorCursors";
import { CollaboratorList } from "@/components/collaboration/CollaboratorList";
import { CommentsSystem } from "@/components/collaboration/CommentsSystem";
import { useAuth } from "@/contexts/AuthContext";

export default function CollaborationTestPage() {
  const { user, profile } = useAuth();
  const {
    initializeQuizCollaboration,
    broadcastChange,
    isCollaborationEnabled,
    isConnected,
    collaborators,
    comments,
    changes,
    addComment,
    updateCursor,
    updateActiveElement,
    cleanup
  } = useCollaboration();

  const { trackElement } = useElementTracking();
  useMouseTracking(); // Enable cursor tracking

  const [testQuizId, setTestQuizId] = useState("test-collaboration-quiz");
  const [isInitialized, setIsInitialized] = useState(false);
  const [testData, setTestData] = useState({
    title: "Collaboration Test Quiz",
    description: "Testing real-time collaboration features",
    question: "What is the capital of France?",
    option1: "Paris",
    option2: "London",
    option3: "Berlin",
    option4: "Madrid"
  });
  const [testResults, setTestResults] = useState<Array<{
    test: string;
    status: 'passed' | 'failed' | 'pending';
    details?: string;
  }>>([]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  const initializeCollaboration = async () => {
    if (!user && !profile) {
      alert("Please log in to test collaboration features");
      return;
    }

    try {
      const success = await initializeQuizCollaboration(testQuizId);
      setIsInitialized(success);

      if (success) {
        addTestResult("Collaboration Initialization", "passed", "Successfully connected to collaboration service");
      } else {
        addTestResult("Collaboration Initialization", "failed", "Failed to initialize collaboration");
      }
    } catch (error) {
      addTestResult("Collaboration Initialization", "failed", `Error: ${error}`);
    }
  };

  const addTestResult = (test: string, status: 'passed' | 'failed' | 'pending', details?: string) => {
    setTestResults(prev => [
      ...prev.filter(r => r.test !== test),
      { test, status, details }
    ]);
  };

  const testPresenceTracking = async () => {
    addTestResult("Presence Tracking", "pending", "Testing user presence...");

    try {
      // Simulate cursor movement
      updateCursor(Math.random() * 1000, Math.random() * 1000);

      // Wait a moment for updates
      setTimeout(() => {
        if (isConnected) {
          addTestResult("Presence Tracking", "passed", "Cursor position updated successfully");
        } else {
          addTestResult("Presence Tracking", "failed", "Not connected to collaboration service");
        }
      }, 1000);
    } catch (error) {
      addTestResult("Presence Tracking", "failed", `Error: ${error}`);
    }
  };

  const testElementTracking = () => {
    addTestResult("Element Tracking", "pending", "Testing active element tracking...");

    try {
      trackElement('question', 'test-question-1');
      addTestResult("Element Tracking", "passed", "Element tracking activated successfully");
    } catch (error) {
      addTestResult("Element Tracking", "failed", `Error: ${error}`);
    }
  };

  const testComments = async () => {
    addTestResult("Comments System", "pending", "Testing comments functionality...");

    try {
      const testComment = `Test comment at ${new Date().toLocaleTimeString()}`;
      const success = await addComment(testComment, "test-question-1");

      if (success) {
        addTestResult("Comments System", "passed", "Comment added successfully");
      } else {
        addTestResult("Comments System", "failed", "Failed to add comment");
      }
    } catch (error) {
      addTestResult("Comments System", "failed", `Error: ${error}`);
    }
  };

  const testChangeBroadcasting = async () => {
    addTestResult("Change Broadcasting", "pending", "Testing change broadcast...");

    try {
      await broadcastChange(
        'update',
        'question',
        'test-question-1',
        { question: 'Old question text' },
        { question: testData.question }
      );
      addTestResult("Change Broadcasting", "passed", "Change broadcast sent successfully");
    } catch (error) {
      addTestResult("Change Broadcasting", "failed", `Error: ${error}`);
    }
  };

  const runAllTests = async () => {
    setTestResults([]);

    if (!isInitialized) {
      await initializeCollaboration();
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    await testPresenceTracking();
    await new Promise(resolve => setTimeout(resolve, 500));

    testElementTracking();
    await new Promise(resolve => setTimeout(resolve, 500));

    await testComments();
    await new Promise(resolve => setTimeout(resolve, 500));

    await testChangeBroadcasting();
  };

  const currentUser = user || profile;

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative">
      {/* Collaboration UI Elements */}
      {isCollaborationEnabled && (
        <>
          <CollaboratorCursors />
          <div className="fixed top-4 right-4 z-40">
            <CollaboratorList />
          </div>
        </>
      )}

      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Real-time Collaboration Testing</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          This page tests all real-time collaboration features including presence tracking,
          comments, cursor synchronization, and change broadcasting.
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Collaboration Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={isCollaborationEnabled ? "default" : "secondary"}>
              {isCollaborationEnabled ? "Available" : "Disabled"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Connection Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={isConnected ? "default" : "destructive"}>
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Active Collaborators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{collaborators.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Comments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{comments.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Authentication Check */}
      {!currentUser && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertDescription className="text-yellow-800">
            <div className="flex items-center justify-between">
              <span>Please log in to test collaboration features.</span>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => window.location.href = "/creator-login"}>
                  Creator Login
                </Button>
                <Button size="sm" variant="outline" onClick={() => window.location.href = "/creator-register"}>
                  Register
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Testing Interface */}
      <Tabs defaultValue="setup" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="setup">Setup</TabsTrigger>
          <TabsTrigger value="testing">Testing</TabsTrigger>
          <TabsTrigger value="realtime">Real-time Demo</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="setup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Collaboration Setup</CardTitle>
              <CardDescription>
                Initialize the collaboration system for testing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="quiz-id">Test Quiz ID</Label>
                <Input
                  id="quiz-id"
                  value={testQuizId}
                  onChange={(e) => setTestQuizId(e.target.value)}
                  placeholder="test-collaboration-quiz"
                  className="mt-1"
                />
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={initializeCollaboration}
                  disabled={!currentUser || isInitialized}
                >
                  {isInitialized ? "Initialized" : "Initialize Collaboration"}
                </Button>

                {isInitialized && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      cleanup();
                      setIsInitialized(false);
                    }}
                  >
                    Reset
                  </Button>
                )}
              </div>

              {!isCollaborationEnabled && (
                <Alert>
                  <AlertDescription>
                    Collaboration features require Supabase configuration.
                    This test will work in demo mode with limited functionality.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feature Testing</CardTitle>
              <CardDescription>
                Test individual collaboration features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Button
                  onClick={testPresenceTracking}
                  disabled={!isInitialized}
                  variant="outline"
                >
                  Test Presence Tracking
                </Button>

                <Button
                  onClick={testElementTracking}
                  disabled={!isInitialized}
                  variant="outline"
                >
                  Test Element Tracking
                </Button>

                <Button
                  onClick={testComments}
                  disabled={!isInitialized}
                  variant="outline"
                >
                  Test Comments System
                </Button>

                <Button
                  onClick={testChangeBroadcasting}
                  disabled={!isInitialized}
                  variant="outline"
                >
                  Test Change Broadcasting
                </Button>
              </div>

              <div className="pt-4">
                <Button
                  onClick={runAllTests}
                  disabled={!currentUser}
                  className="w-full"
                >
                  Run All Tests
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="realtime" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Interactive Test Area */}
            <Card>
              <CardHeader>
                <CardTitle>Interactive Test Area</CardTitle>
                <CardDescription>
                  Interact with these elements to test real-time features
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Quiz Title</Label>
                  <Input
                    value={testData.title}
                    onChange={(e) => setTestData(prev => ({ ...prev, title: e.target.value }))}
                    onFocus={() => trackElement('quiz', 'title')}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Question Text</Label>
                  <Textarea
                    value={testData.question}
                    onChange={(e) => setTestData(prev => ({ ...prev, question: e.target.value }))}
                    onFocus={() => trackElement('question', 'test-question-1')}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Option 1</Label>
                    <Input
                      value={testData.option1}
                      onChange={(e) => setTestData(prev => ({ ...prev, option1: e.target.value }))}
                      onFocus={() => trackElement('option', 'option-1')}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Option 2</Label>
                    <Input
                      value={testData.option2}
                      onChange={(e) => setTestData(prev => ({ ...prev, option2: e.target.value }))}
                      onFocus={() => trackElement('option', 'option-2')}
                      className="mt-1"
                    />
                  </div>
                </div>

                {/* Comments for the question */}
                <div className="pt-4 border-t">
                  <CommentsSystem questionId="test-question-1" />
                </div>
              </CardContent>
            </Card>

            {/* Real-time Information */}
            <Card>
              <CardHeader>
                <CardTitle>Real-time Information</CardTitle>
                <CardDescription>
                  Live data from collaboration system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Active Collaborators</h4>
                  {collaborators.length > 0 ? (
                    <div className="space-y-2">
                      {collaborators.map((collaborator) => (
                        <div key={collaborator.userId} className="p-2 bg-gray-50 rounded text-sm">
                          <div className="font-medium">{collaborator.userName}</div>
                          <div className="text-gray-600 text-xs">
                            {collaborator.activeElement ?
                              `Editing ${collaborator.activeElement.type}: ${collaborator.activeElement.id}` :
                              'Browsing'
                            }
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No other collaborators online</p>
                  )}
                </div>

                <div>
                  <h4 className="font-medium mb-2">Recent Changes</h4>
                  {changes.length > 0 ? (
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {changes.slice(-5).reverse().map((change) => (
                        <div key={change.id} className="text-xs p-2 bg-blue-50 rounded">
                          <span className="font-medium">{change.userName}</span> {change.changeType}d {change.targetType}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No recent changes</p>
                  )}
                </div>

                <div>
                  <h4 className="font-medium mb-2">Instructions</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• Open this page in multiple browser windows</p>
                    <p>• Log in as the same user in each window</p>
                    <p>• Edit the form fields and see real-time updates</p>
                    <p>• Move your mouse to see cursor tracking</p>
                    <p>• Add comments to test the comments system</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
              <CardDescription>
                Results from collaboration feature testing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {testResults.length > 0 ? (
                <div className="space-y-3">
                  {testResults.map((result, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <span className="font-medium">{result.test}</span>
                        {result.details && (
                          <p className="text-sm text-gray-600 mt-1">{result.details}</p>
                        )}
                      </div>
                      <Badge
                        variant={
                          result.status === 'passed' ? 'default' :
                          result.status === 'failed' ? 'destructive' : 'secondary'
                        }
                      >
                        {result.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No test results yet. Run the tests to see results here.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Environment Information */}
          <Card>
            <CardHeader>
              <CardTitle>Environment Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">System Status</h4>
                  <div className="space-y-1">
                    <div>Collaboration Enabled: {isCollaborationEnabled ? 'Yes' : 'No'}</div>
                    <div>Connected: {isConnected ? 'Yes' : 'No'}</div>
                    <div>User: {currentUser ? currentUser.name || 'Logged in' : 'Not logged in'}</div>
                    <div>Browser: {typeof window !== 'undefined' ? navigator.userAgent.split(' ').slice(-1)[0] : 'Unknown'}</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Performance</h4>
                  <div className="space-y-1">
                    <div>Active Collaborators: {collaborators.length}</div>
                    <div>Total Comments: {comments.length}</div>
                    <div>Total Changes: {changes.length}</div>
                    <div>Memory Usage: {typeof window !== 'undefined' && 'memory' in performance ? Math.round((performance as any).memory.usedJSHeapSize / 1048576) + ' MB' : 'Unknown'}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quiz-level comments */}
      <Card>
        <CardHeader>
          <CardTitle>Quiz-level Comments</CardTitle>
          <CardDescription>
            Test the comments system at the quiz level
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CommentsSystem />
        </CardContent>
      </Card>
    </div>
  );
}
