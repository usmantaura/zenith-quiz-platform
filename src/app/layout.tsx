import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/Navigation";
import { AuthProvider } from "@/contexts/AuthContext";
import { CollaborationProvider } from "@/contexts/CollaborationContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zenith - Online Assessment Platform",
  description: "The most intuitive online assessment platform for educators and students.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CollaborationProvider>
            <Navigation />
            <main className="container mx-auto px-4 py-8">
              {children}
            </main>
          </CollaborationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
