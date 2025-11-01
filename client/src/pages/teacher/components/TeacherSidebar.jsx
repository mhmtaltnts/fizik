// src/components/teacher/TeacherSidebar.jsx
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { BookOpen, FileText, Users, Home, Settings } from "lucide-react";

export default function TeacherSidebar() {
  const location = useLocation();

  const navLinks = [
    { name: "Ana Sayfa", href: "/teacher", icon: <Home className="h-5 w-5" /> },
    {
      name: "Derslerim",
      href: "/teacher/lessons",
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      name: "Quizler",
      href: "/teacher/quizzes",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      name: "Öğrenciler",
      href: "/teacher/students",
      icon: <Users className="h-5 w-5" />,
    },
    {
      name: "Ayarlar",
      href: "/teacher/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  return (
    <div className="w-64 border-r bg-white p-4 shadow-sm">
      <div className="mb-8 flex items-center justify-center">
        <Link to="/teacher" className="text-lg font-semibold">
          Eğitmen Paneli
        </Link>
      </div>
      <nav className="space-y-1">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            className={cn(
              "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              location.pathname === link.href
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-100",
            )}
          >
            <span className="mr-3">{link.icon}</span>
            {link.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
