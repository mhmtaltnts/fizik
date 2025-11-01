// src/pages/admin/DashboardPage.jsx
import { useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useGetTopicsQuery } from "@/store/api/topicApiSlice";
import { useGetStatsQuery } from "@/store/api/topicApiSlice";
import { Button } from "@/components/ui/button.jsx";
import { Activity, BookOpen, Users, BarChart2, Clock, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import RecentTopicsTable from "./components/RecentTopicsTable";
import AdminQuickActions from "./components/AdminQuickActions";
import SystemStatus from "./components/SystemStatus";
import { toast } from "react-hot-toast";

const AdminDashboardPage = () => {
  const navigate = useNavigate();

  // Fetch topics data with pagination
  const {
    data,
    isLoading: isTopicsLoading,
    isError: isTopicsError,
    error: topicsError,
  } = useGetTopicsQuery({
    page: 1,
    limit: 5,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // Fetch stats data
  const {
    data: stats,
    isLoading: isStatsLoading,
    isError: isStatsError,
    error: statsError,
  } = useGetStatsQuery();

  useEffect(() => {
    if (isTopicsError || isStatsError) {
      toast.error("Hata oluştu");
    }
  }, [isTopicsError, isStatsError, topicsError, statsError, toast]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Yönetici Paneli</h1>
          <p className="text-muted-foreground">
            Sistem istatistikleri ve hızlı erişim
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/admin/users")}>
            Kullanıcıları Yönet
          </Button>
          <Button onClick={() => navigate("/admin/content-moderation")}>
            İçerik Moderasayonu
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Toplam Konu</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.data?.overview?.totalTopics || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Yayınlanan Konu
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.data?.overview?.publishedTopics || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Aktif Kullanıcı
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                {/* Replace with actual user count when you have the endpoint */}
                1,248
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Ort. Çalışma Süresi
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.data?.overview?.averageDuration || 0} dk
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Son Eklenen Konular</CardTitle>
          </CardHeader>
          <CardContent>
            {isTopicsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <RecentTopicsTable topics={data?.topics || []} />
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-6">
          <AdminQuickActions />
          <SystemStatus />
        </div>
      </div>

      {/* Grade Distribution */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Sınıflara Göre Konu Dağılımı</CardTitle>
            <Button variant="ghost" size="sm">
              <BarChart2 className="mr-2 h-4 w-4" />
              Tüm İstatistikler
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isStatsLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Skeleton className="h-full w-full" />
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {stats?.data?.byGrade?.map((gradeStat) => (
                <div key={gradeStat._id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {gradeStat._id}. Sınıf
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {gradeStat.count}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{
                        width: `${(gradeStat.count / stats?.data?.overview?.totalTopics) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Son Aktivite</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-start">
                <div className="mr-4 rounded-full bg-gray-100 p-2">
                  <Activity className="h-4 w-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Yeni konu eklendi</h4>
                    <span className="text-sm text-muted-foreground">
                      2 saat önce
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    "Elektrik Akımı" konusu 10. sınıf müfredatına eklendi
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboardPage;
