// src/pages/topics/TopicStatsPage.tsx
import { useParams, Link } from "react-router-dom";
import {
  useGetTopicByIdQuery,
  useGetTopicStatsQuery,
} from "@/store/api/topicApiSlice";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { ArrowLeftIcon } from "@radix-ui/react-icons";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const TopicStatsPage = () => {
  const { id } = useParams();

  const { data: topic, isLoading: isTopicLoading } = useGetTopicByIdQuery(
    id || "",
  );
  const { data: stats, isLoading: isStatsLoading } = useGetTopicStatsQuery(
    id || "",
  );

  if (isTopicLoading || isStatsLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!topic || !stats) {
    toast.error("Hata");
    return <div>Error loading stats</div>;
  }

  const completionData = [
    { name: "Tamamlanma", value: stats.stats.averageCompletion || 0 },
    { name: "Kalan", value: 100 - (stats.stats.averageCompletion || 0) },
  ];

  const activityData = [
    { name: "Görüntülenme", value: stats.stats.viewCount || 0 },
    { name: "Dersler", value: stats.stats.totalLessons || 0 },
    { name: "Quizler", value: stats.stats.totalQuizzes || 0 },
  ];

  return (
    <div className="space-y-4">
      <Button variant="ghost" asChild>
        <Link to={`/dashboard/topics/${id}`}>
          <ArrowLeftIcon className="mr-2 h-4 w-4" />
          Konuya Dön
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{topic.title} İstatistikleri</CardTitle>
          <CardDescription>
            Konuyla ilgili detaylı istatistikler
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4">
              <h3 className="mb-2 font-medium">Toplam Görüntülenme</h3>
              <p className="text-3xl font-bold">{stats.stats.viewCount || 0}</p>
            </div>
            <div className="rounded-lg border p-4">
              <h3 className="mb-2 font-medium">Ders Sayısı</h3>
              <p className="text-3xl font-bold">
                {stats.stats.totalLessons || 0}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <h3 className="mb-2 font-medium">Quiz Sayısı</h3>
              <p className="text-3xl font-bold">
                {stats.stats.totalQuizzes || 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg border p-4">
              <h3 className="mb-4 font-medium">Aktivite Dağılımı</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <h3 className="mb-4 font-medium">Tamamlanma Oranı</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={completionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {completionData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TopicStatsPage;
