import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pipeline Master - Computer Architecture AI Tutor",
  description: "Interactive Computer Architecture AI Tutor and Pipeline Simulator. Learn Single/Multi-Cycle processors, assembly, pipeline execution, hazards, stalls, flushes, forwarding, and take customized exams.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-gray-950 text-gray-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
