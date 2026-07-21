"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, MessageSquare, FlaskConical, FileQuestion, BookOpen, Code2, AlertTriangle } from "lucide-react";

const navItems = [
  { href: "/", label: "בית", icon: Cpu },
  { href: "/tutor", label: "הסבר בינה מלאכותית", icon: MessageSquare },
  { href: "/simulator", label: "סימולטור", icon: FlaskConical },
  { href: "/pseudo-trainer", label: "Pseudo → Assembly", icon: Code2 },
  { href: "/hazard-trainer", label: "Pipeline Hazards", icon: AlertTriangle },
  { href: "/quiz", label: "בחנים ומבחנים", icon: FileQuestion },
  { href: "/topics", label: "נושאים", icon: BookOpen },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="bg-gray-900/80 backdrop-blur-lg border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Cpu className="w-7 h-7 text-cyan-400" />
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Pipeline Master
            </span>
          </Link>
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                      : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
