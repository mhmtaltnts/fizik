// src/layouts/TeacherLayout.jsx
import { Outlet, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  FileText,
  Users,
  Home,
  Settings,
  MessageSquare,
  Calendar,
  Award,
  Menu,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useLogOutMutation } from "@/store/api/authApiSlice";
import { useEffect } from "react";
import logo from "@/assets/logo.svg";

export default function TeacherLayout() {
  const navigate = useNavigate();
  const [logOut, { isLoading, isError, isSuccess }] = useLogOutMutation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isSuccess) navigate("/");
  }, [isSuccess, navigate]);

  const handleLogout = async () => {
    await logOut();
    if (isError) {
      {
        toast.error("Çıkş esnasında hata oluştu");
      }
    }
  };

  const navItems = [
    { name: "Ana Sayfa", href: "/teacher", icon: Home },
    {
      name: "Konular",
      href: "/teacher/topics",
      icon: BookOpen,
    },
    {
      name: "Derslerim",
      href: "/teacher/lessons",
      icon: BookOpen,
    },
    {
      name: "Quizler",
      href: "/teacher/quizzes",
      icon: FileText,
    },
    {
      name: "Öğrenciler",
      href: "/teacher/students",
      icon: Users,
    },
    {
      name: "Takvim",
      href: "/teacher/calendar",
      icon: Calendar,
    },
    {
      name: "Mesajlar",
      href: "/teacher/messages",
      icon: MessageSquare,
    },
    {
      name: "Başarılar",
      href: "/teacher/achievements",
      icon: Award,
    },
    {
      name: "Ayarlar",
      href: "/teacher/settings",
      icon: Settings,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">Çıkış yapılıyor...</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">Çıkış yapılıyor...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
          <div className="flex h-16 shrink-0 items-center">
            <Link to="/admin">
              <img
                className="mt-4 h-18 w-auto"
                src={logo}
                alt="Fizik Eğitim Platformu"
              />
            </Link>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul className="-mx-2 space-y-1">
                  {navItems.map((item) => (
                    <li key={item.name}>
                      <Link
                        to={item.href}
                        className={cn(
                          item.current
                            ? "bg-gray-100 text-blue-600"
                            : "text-gray-700 hover:bg-gray-100 hover:text-blue-600",
                          "group flex gap-x-3 rounded-md p-2 text-sm font-medium",
                        )}
                      >
                        <item.icon
                          className={cn(
                            item.current
                              ? "text-blue-600"
                              : "text-gray-500 group-hover:text-blue-600",
                            "h-5 w-5 shrink-0",
                          )}
                        />
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
              <li className="mt-auto">
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-x-3 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-red-600"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5 text-gray-500 group-hover:text-red-600" />
                  Çıkış Yap
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Mobile menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed top-4 left-4 z-40 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 px-0">
          <div className="mt-2 flex items-center justify-between px-3">
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
              <img
                className="h-12 w-auto"
                src={logo}
                alt="Fizik Eğitim Platformu"
              />
            </Link>
          </div>
          <nav>
            <ul className="space-y-1 px-2">
              {navItems.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      item.current
                        ? "bg-gray-100 text-blue-600"
                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600",
                      "group flex gap-x-3 rounded-md p-2 text-sm font-medium",
                    )}
                  >
                    <item.icon
                      className={cn(
                        item.current
                          ? "text-blue-600"
                          : "text-gray-500 group-hover:text-blue-600",
                        "h-5 w-5 shrink-0",
                      )}
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="absolute right-0 bottom-0 left-0 border-t p-4">
            <Button
              variant="ghost"
              className="w-full justify-start gap-x-3 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-red-600"
              onClick={() => {
                handleLogout();
                setMobileMenuOpen(false);
              }}
            >
              <LogOut className="h-5 w-5 text-gray-500 group-hover:text-red-600" />
              Çıkış Yap
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className="flex-1 lg:pl-64">
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
