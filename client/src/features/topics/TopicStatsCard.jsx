// src/pages/topics/TopicStatsCard.tsx
import { useGetTopicStatsQuery } from "@/store/api/topicApiSlice";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import LoadingSpinner from "@/components/ui/LoadingSpinner";

const TopicStatsCard = ({ topicId }) => {
  const { data: stats, isLoading } = useGetTopicStatsQuery(topicId);

  const chartData = [
    { name: "Görüntülenme", value: stats?.stats.viewCount || 0 },
    { name: "Ders Sayısı", value: stats?.stats.totalLessons || 0 },
    { name: "Quiz Sayısı", value: stats?.stats.totalQuizzes || 0 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>İstatistikler</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Görüntülenme</p>
                <p className="text-2xl font-bold">
                  {stats?.stats.viewCount || 0}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ders Sayısı</p>
                <p className="text-2xl font-bold">
                  {stats?.stats.totalLessons || 0}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Quiz Sayısı</p>
                <p className="text-2xl font-bold">
                  {stats?.stats.totalQuizzes || 0}
                </p>
              </div>
            </div>

            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TopicStatsCard;
