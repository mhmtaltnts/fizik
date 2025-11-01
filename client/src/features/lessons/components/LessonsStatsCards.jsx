import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Globe, Eye, Star } from "lucide-react";

const LessonsStatsCards = ({ lessonsData }) => {
  const stats = {
    total: lessonsData?.total || 0,
    published: lessonsData?.data?.filter((l) => l.isPublished).length || 0,
    totalViews:
      lessonsData?.data?.reduce(
        (sum, l) => sum + (l.stats?.viewCount || 0),
        0,
      ) || 0,
    avgRating: lessonsData?.data?.length
      ? (
          lessonsData.data.reduce(
            (sum, l) => sum + (l.stats?.averageRating || 0),
            0,
          ) / lessonsData.data.length
        ).toFixed(1)
      : "0.0",
  };

  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Toplam Ders</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <BookOpen className="h-8 w-8 text-blue-600" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Yayında</p>
              <p className="text-2xl font-bold">{stats.published}</p>
            </div>
            <Globe className="h-8 w-8 text-green-600" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Toplam Görüntülenme</p>
              <p className="text-2xl font-bold">
                {stats.totalViews.toLocaleString()}
              </p>
            </div>
            <Eye className="h-8 w-8 text-purple-600" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Ortalama Puan</p>
              <p className="text-2xl font-bold">{stats.avgRating}</p>
            </div>
            <Star className="h-8 w-8 text-yellow-600" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LessonsStatsCards;
