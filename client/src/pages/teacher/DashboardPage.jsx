// src/pages/teacher/DashboardPage.jsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Users, BarChart2, FileText } from "lucide-react";
import useAuth from "@/utils/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { useGetTeacherStatsQuery } from "@/store/api/teacherApiSlice";

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: stats, isLoading } = useGetTeacherStatsQuery();

  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar",
    );
  }, []);

  const quickActions = [
    {
      title: "Konu Ekle",
      icon: <BookOpen className="h-5 w-5" />,
      onClick: () => navigate("/teacher/topics/new"),
    },
    {
      title: "Ders Ekle",
      icon: <BookOpen className="h-5 w-5" />,
      onClick: () => navigate("/teacher/lessons/new"),
    },
    {
      title: "Quiz Oluştur",
      icon: <FileText className="h-5 w-5" />,
      onClick: () => navigate("/teacher/quizzes/new"),
    },
    {
      title: "Öğrenciler",
      icon: <Users className="h-5 w-5" />,
      onClick: () => navigate("/teacher/students"),
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          {greeting}, {user?.profile?.firstName}!
        </h1>
        <p className="text-muted-foreground">
          Öğretmen panelinize hoş geldiniz
        </p>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <StatsCard
              title="Toplam Ders"
              value={stats?.totalLessons || 0}
              icon={<BookOpen className="h-6 w-6 text-blue-500" />}
              description="Bu ay oluşturulanlar"
            />
            <StatsCard
              title="Aktif Öğrenciler"
              value={stats?.activeStudents || 0}
              icon={<Users className="h-6 w-6 text-green-500" />}
              description="Son 30 gün"
            />
            <StatsCard
              title="Ortalama Puan"
              value={
                stats?.averageScore ? stats.averageScore.toFixed(1) : "0.0"
              }
              icon={<BarChart2 className="h-6 w-6 text-yellow-500" />}
              description="Tüm quizler"
            />
            <StatsCard
              title="Toplam Süre"
              value={stats?.totalHours || 0}
              icon={<Clock className="h-6 w-6 text-purple-500" />}
              description="Ders saatleri"
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="mb-4 text-xl font-semibold">Hızlı Erişim</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-24 flex-col gap-2"
              onClick={action.onClick}
            >
              {action.icon}
              {action.title}
            </Button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Son Aktivite</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : stats?.recentActivity?.length > 0 ? (
            <ul className="divide-y">
              {stats.recentActivity.map((activity, index) => (
                <li key={index} className="py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {activity.time}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-muted-foreground">
              Henüz aktivite bulunmamaktadır
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCard({ title, value, icon, description }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
