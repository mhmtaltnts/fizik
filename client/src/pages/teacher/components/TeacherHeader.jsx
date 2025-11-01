// src/components/teacher/TeacherHeader.jsx
import { Button } from "@/components/ui/button";
import { Bell, Search, Menu } from "lucide-react";
import { Input } from "@/components/ui/input";
import UserDropdown from "@/components/UserDropdown";

export default function TeacherHeader({ onMenuToggle }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="flex h-16 items-center justify-between px-4">
        <Button variant="ghost" size="icon" onClick={onMenuToggle}>
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex flex-1 items-center justify-center px-4 md:justify-end">
          <div className="w-full max-w-md">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input type="search" placeholder="Ara..." className="pl-10" />
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}
