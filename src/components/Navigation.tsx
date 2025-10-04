"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useState, useEffect } from "react";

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

export function Navigation() {
  const [userMode, setUserMode] = useState<"creator" | "taker">("creator");
  const [currentCreator, setCurrentCreator] = useState<CreatorProfile | null>(null);
  const [studentName, setStudentName] = useState("Alex Smith");

  // Load creator and student data from localStorage
  useEffect(() => {
    // Load current creator
    const savedCreator = localStorage.getItem('zenith-current-creator');
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator);
        setCurrentCreator(creator);
      } catch (error) {
        console.error('Error loading current creator:', error);
      }
    }

    // Load student name (fallback)
    const savedStudentName = localStorage.getItem('zenith-student-name');
    if (savedStudentName) setStudentName(savedStudentName);

    // Listen for settings updates
    const handleSettingsUpdate = (event: CustomEvent) => {
      if (event.detail.studentName) {
        setStudentName(event.detail.studentName);
      }
    };

    // Listen for creator auth updates
    const handleCreatorUpdate = () => {
      const savedCreator = localStorage.getItem('zenith-current-creator');
      if (savedCreator) {
        try {
          const creator = JSON.parse(savedCreator);
          setCurrentCreator(creator);
        } catch (error) {
          console.error('Error loading updated creator:', error);
        }
      } else {
        setCurrentCreator(null);
      }
    };

    window.addEventListener('zenith-settings-updated', handleSettingsUpdate as EventListener);
    window.addEventListener('zenith-creator-updated', handleCreatorUpdate as EventListener);

    return () => {
      window.removeEventListener('zenith-settings-updated', handleSettingsUpdate as EventListener);
      window.removeEventListener('zenith-creator-updated', handleCreatorUpdate as EventListener);
    };
  }, []);

  const handleCreatorLogout = () => {
    localStorage.removeItem('zenith-current-creator');
    setCurrentCreator(null);
    window.dispatchEvent(new Event('zenith-creator-updated'));
    // Redirect to home or login page
    window.location.href = '/';
  };

  return (
    <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between mobile-stack md:flex-row">
        <div className="flex items-center space-x-6">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">Z</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Zenith</span>
          </Link>

          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1" role="radiogroup" aria-label="User mode selection">
            <Button
              variant={userMode === "creator" ? "default" : "ghost"}
              size="sm"
              onClick={() => setUserMode("creator")}
              className="text-xs focus-visible-ring"
              role="radio"
              aria-checked={userMode === "creator"}
              aria-label="Switch to creator mode"
            >
              Creator
            </Button>
            <Button
              variant={userMode === "taker" ? "default" : "ghost"}
              size="sm"
              onClick={() => setUserMode("taker")}
              className="text-xs focus-visible-ring"
              role="radio"
              aria-checked={userMode === "taker"}
              aria-label="Switch to taker mode"
            >
              Taker
            </Button>
          </div>
        </div>

        <NavigationMenu>
          <NavigationMenuList>
            {userMode === "creator" ? (
              currentCreator ? (
                <>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/dashboard" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Dashboard
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/create-quiz" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Create Quiz
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/quiz-library" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Quiz Library
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/analytics" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Analytics
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/collaboration-test" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Collaboration Test
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/notifications" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Notifications
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                </>
              ) : (
                <>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/creator-login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Sign In
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link href="/creator-register" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        Register
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                </>
              )
            ) : (
              <>
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/student-login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                      Take Quiz
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/my-results" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                      My Results
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </>
            )}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center space-x-3">
          {userMode === "creator" && currentCreator ? (
            <>
              <Link href="/creator-profile">
                <Badge variant="secondary" className="text-xs cursor-pointer hover:bg-gray-200">
                  {currentCreator.name}
                </Badge>
              </Link>
              <Button variant="outline" size="sm" onClick={handleCreatorLogout}>
                Sign Out
              </Button>
            </>
          ) : userMode === "taker" ? (
            <>
              <Badge variant="secondary" className="text-xs">
                {studentName}
              </Badge>
              <Link href="/settings">
                <Button variant="outline" size="sm">
                  Settings
                </Button>
              </Link>
            </>
          ) : (
            <Link href="/creator-login">
              <Button size="sm">
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
