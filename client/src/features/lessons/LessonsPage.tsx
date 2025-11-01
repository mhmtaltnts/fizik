import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-hot-toast";

// API Hooks
import {
  useGetLessonsQuery,
  useUpdateLessonPublishStatusMutation,
  useDeleteLessonMutation,
} from "@/features/lessons/lessonApiSlice";
import { useGetTopicsQuery } from "@/store/api/topicApiSlice";

// Bileşenler
import LessonsStatsCards from "./components/LessonsStatsCards";
import LessonsFilterBar from "./components/LessonsFilterBar";
import LessonsTableView from "./components/LessonsTableView";
import LessonsCardView from "./components/LessonsCardView";
import LessonDetailDialog from "./components/LessonDetailDialog";
import EmptyState from "./components/EmptyState";

const LessonsPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState({
    search: "",
    topicId: "",
    difficulty: "",
    isPublished: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [viewMode, setViewMode] = useState("table");

  // API Calls
  const {
    data: lessonsData,
    isLoading: lessonsLoading,
    error: lessonsError,
    refetch,
  } = useGetLessonsQuery({
    page,
    limit,
    ...filters,
  });

  const { data: topicsData, isLoading: topicsLoading } = useGetTopicsQuery({
    page: 1,
    limit: 100,
  });

  const [updatePublishStatus] = useUpdateLessonPublishStatusMutation();
  const [deleteLesson] = useDeleteLessonMutation();

  // Handle errors
  useEffect(() => {
    if (lessonsError) {
      toast.error("Dersler yüklenirken bir hata oluştu");
    }
  }, [lessonsError]);

  // Filtreleme fonksiyonları
  const handleSearchChange = (value) => {
    setFilters((prev) => ({ ...prev, search: value }));
    setPage(1);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  // Ders işlemleri
  const handlePublishToggle = async (lessonId, currentStatus) => {
    try {
      await updatePublishStatus({
        id: lessonId,
        isPublished: !currentStatus,
      }).unwrap();
      toast.success("Ders yayım durumu güncellendi");
      refetch();
    } catch (error) {
      toast.error("Hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    try {
      await deleteLesson(lessonId).unwrap();
      toast.success("Ders silindi");
      refetch();
    } catch (error) {
      toast.error("Hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  const handleViewLesson = (lesson) => {
    setSelectedLesson(lesson);
  };

  const handleEditLesson = (lesson) => {
    navigate(`/lessons/edit/${lesson._id}`);
  };

  // Yardımcı fonksiyonlar
  const getDifficultyBadge = (difficulty) => {
    const variants = {
      easy: "bg-green-100 text-green-800 border-green-200",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      hard: "bg-red-100 text-red-800 border-red-200",
    };
    const labels = { easy: "Kolay", medium: "Orta", hard: "Zor" };

    return (
      <Badge variant="outline" className={variants[difficulty]}>
        {labels[difficulty]}
      </Badge>
    );
  };

  const formatDuration = (minutes) => `${minutes} dk`;
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("tr-TR");
  const formatCompletionRate = (completion, views) =>
    views > 0 ? `${Math.round((completion / views) * 100)}%` : "0%";

  // Sayfalama
  const totalPages = lessonsData ? Math.ceil(lessonsData.total / limit) : 0;
  const canPrevious = page > 1;
  const canNext = page < totalPages;

  // Loading state
  if (lessonsLoading || topicsLoading) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-64 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-50/50 p-6">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dersler</h1>
            <p className="mt-1 text-gray-600">
              {lessonsData?.total || 0} ders bulundu
            </p>
          </div>
          <Button
            onClick={() => navigate("/admin/lessons/new")}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Yeni Ders
          </Button>
        </div>

        {/* İstatistik Kartları */}
        <LessonsStatsCards lessonsData={lessonsData} />

        {/* Filtreler ve Arama */}
        <LessonsFilterBar
          filters={filters}
          topicsData={topicsData.data.topics || []}
          viewMode={viewMode}
          onSearchChange={handleSearchChange}
          onFilterChange={handleFilterChange}
          onViewModeChange={handleViewModeChange}
        />

        {/* İçerik Görünümü */}
        <Card className="w-full overflow-x-auto">
          <CardContent className="w-full p-0">
            {viewMode === "table" ? (
              <LessonsTableView
                lessons={lessonsData?.data}
                onViewLesson={handleViewLesson}
                onEditLesson={handleEditLesson}
                onTogglePublish={handlePublishToggle}
                onDeleteLesson={handleDeleteLesson}
                getDifficultyBadge={getDifficultyBadge}
                formatDuration={formatDuration}
                formatCompletionRate={formatCompletionRate}
              />
            ) : (
              <LessonsCardView
                lessons={lessonsData?.data}
                onViewLesson={handleViewLesson}
                onEditLesson={handleEditLesson}
                getDifficultyBadge={getDifficultyBadge}
                formatDuration={formatDuration}
                formatCompletionRate={formatCompletionRate}
              />
            )}
          </CardContent>
        </Card>

        {/* Sayfalama */}
        {lessonsData?.total > 0 && (
          <div className="flex items-center justify-between px-2">
            <div className="text-sm text-gray-700">
              Toplam {lessonsData.total} kayıttan {(page - 1) * limit + 1}-
              {Math.min(page * limit, lessonsData.total)} arası gösteriliyor
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={!canPrevious}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Önceki
              </Button>
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                {totalPages > 5 && <span className="px-2">...</span>}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={!canNext}
              >
                Sonraki
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Boş Durum */}
        {!lessonsLoading &&
          (!lessonsData?.data || lessonsData.data.length === 0) && (
            <EmptyState
              filters={filters}
              onCreateNew={() => navigate("/admin/lessons/new")}
            />
          )}

        {/* Ders Detay Dialog */}
        <LessonDetailDialog
          lesson={selectedLesson}
          open={!!selectedLesson}
          onOpenChange={() => setSelectedLesson(null)}
          onTogglePublish={handlePublishToggle}
          getDifficultyBadge={getDifficultyBadge}
          formatDuration={formatDuration}
          formatCompletionRate={formatCompletionRate}
          formatDate={formatDate}
        />
      </div>
    </div>
  );
};

export default LessonsPage;
