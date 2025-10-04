import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <Badge variant="secondary" className="text-sm px-4 py-2">
          Welcome to the Future of Assessments
        </Badge>
        <h1 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight">
          The Most <span className="text-blue-600">Intuitive</span> Online<br className="hidden md:block" />
          Assessment Platform
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Empowering educators to create meaningful assessments while providing
          learners with a focused, fair, and stress-free testing experience.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
          <Link href="/student-login">
            <Button size="lg" className="w-full sm:w-auto px-8 py-3">
              🎓 Try a Sample Quiz (Student)
            </Button>
          </Link>
          <Link href="/creator-register">
            <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 py-3">
              👩‍🏫 Create Educator Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Quick Start Guide */}
      <section className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🚀 New Here? Get Started in 2 Minutes!
          </h2>
          <p className="text-gray-600">
            Choose your path and experience Zenith's intuitive design
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 text-2xl">🎓</span>
              </div>
              <CardTitle className="text-xl">I'm a Student/Learner</CardTitle>
              <CardDescription>
                Want to take a quiz and see how the platform works?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">What you'll experience:</h4>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• User-friendly quiz interface</li>
                  <li>• Auto-save progress protection</li>
                  <li>• Instant results and feedback</li>
                  <li>• Mobile-friendly design</li>
                </ul>
              </div>
              <Link href="/student-login">
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  Take a Sample Quiz →
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 text-2xl">👩‍🏫</span>
              </div>
              <CardTitle className="text-xl">I'm an Educator</CardTitle>
              <CardDescription>
                Want to create quizzes and see analytics?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">What you'll explore:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Intuitive quiz creation tools</li>
                  <li>• Multiple question types</li>
                  <li>• Detailed analytics dashboard</li>
                  <li>• Student performance tracking</li>
                </ul>
              </div>
              <Link href="/creator-register">
                <Button className="w-full">
                  Create Creator Account →
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* User Personas Section */}
      <section className="grid md:grid-cols-2 gap-8">
        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-blue-600 text-2xl">👩‍🏫</span>
            </div>
            <CardTitle className="text-2xl">For Educators</CardTitle>
            <CardDescription>
              Prof. Sarah Johnson's Story
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Create engaging assessments with our intuitive quiz builder. Track student
              progress effortlessly and save hours on grading with automated analysis.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Drag-and-drop question builder</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Comprehensive analytics dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Multiple question types</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Easy sharing and distribution</span>
              </div>
            </div>
            <Link href="/creator-register">
              <Button className="w-full mt-6">Create Creator Account</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-600 text-2xl">🎓</span>
            </div>
            <CardTitle className="text-2xl">For Learners</CardTitle>
            <CardDescription>
              Alex Smith's Experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Take quizzes with confidence using our stress-free interface. Get instant
              feedback and review your performance to improve your learning.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Auto-save progress protection</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Clear progress indicators</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Instant results and feedback</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span className="text-sm text-gray-700">Mobile-friendly design</span>
              </div>
            </div>
            <Link href="/student-login">
              <Button variant="outline" className="w-full mt-6">Start Taking Quizzes</Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Features Section */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Why Choose Zenith?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Built with modern UX principles and accessibility in mind
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="text-center border-0 shadow-md">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <span className="text-purple-600 text-xl">⚡</span>
              </div>
              <CardTitle className="text-lg">Lightning Fast</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                Optimized for performance with instant loading and smooth interactions
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-md">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <span className="text-green-600 text-xl">♿</span>
              </div>
              <CardTitle className="text-lg">Fully Accessible</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                WCAG 2.1 AA compliant design ensuring everyone can use our platform
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-md">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 text-xl">📱</span>
              </div>
              <CardTitle className="text-lg">Mobile Ready</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                Seamless experience across desktop, tablet, and mobile devices
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Call to Action */}
      <section className="text-center bg-gray-50 rounded-2xl p-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Ready to Get Started?
        </h2>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Join thousands of educators and students who trust Zenith for their assessment needs.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/student-login">
            <Button size="lg" className="w-full sm:w-auto px-8 py-3">
              Take Your First Quiz
            </Button>
          </Link>
          <Link href="/creator-register">
            <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 py-3">
              Start Creating Quizzes
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
