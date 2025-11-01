// pages/quizzes/index.tsx (Updated)
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Download,
} from "lucide-react";
import { useQuizzes } from "./hooks/useQuizzes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QuizFilters } from "./components/QuizFilters";
import { Quiz, QuizFiltersType } from "./types";

// Mock data for topics and lessons - replace with actual API calls
const mockTopics = [
  { _id: "1", title: "Matematik" },
  { _id: "2", title: "Fizik" },
  { _id: "3", title: "Kimya" },
  { _id: "4", title: "Biyoloji" },
];

const mockLessons = [
  { _id: "1", title: "Trigonometri" },
  { _id: "2", title: "Mekanik" },
  { _id: "3", title: "Organik Kimya" },
  { _id: "4", title: "Genetik" },
];

export default function QuizListPage() {
  const [filters, setFilters] = useState<QuizFiltersType>({
    search: "",
    difficulty: "",
    isPublished: undefined,
    topicId: "",
    lessonId: "",
    sortBy: "createdAt",
    sortOrder: "desc",
    page: 1,
    limit: 10,
  });

  const [showFilters, setShowFilters] = useState(false);
  const [availableTopics] = useState(mockTopics);
  const [availableLessons] = useState(mockLessons);

  const { quizzes, pagination, isLoading, deleteQuiz, page, setPage, refetch } =
    useQuizzes(filters);

  const handleDelete = async (id: string) => {
    if (window.confirm("Bu quizi silmek istediğinizden emin misiniz?")) {
      try {
        await deleteQuiz(id).unwrap();
        refetch();
      } catch (error) {
        console.error("Quiz silinirken hata:", error);
      }
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "success";
      case "medium":
        return "warning";
      case "hard":
        return "destructive";
      default:
        return "default";
    }
  };

  const exportQuizzes = () => {
    console.log("Exporting quizzes...");
  };

  // Helper to check if there are active filters
  const hasActiveFilters = Object.keys(filters).some(
    (key) =>
      key !== "page" &&
      key !== "limit" &&
      key !== "sortBy" &&
      key !== "sortOrder" &&
      filters[key as keyof QuizFiltersType] !== undefined &&
      filters[key as keyof QuizFiltersType] !== "",
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
          <p className="mt-2 text-muted-foreground">Quizler yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Quizler</h1>
          <p className="text-muted-foreground">
            {pagination?.total
              ? `Toplam ${pagination.total} quiz`
              : "Quizleri yönetin"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportQuizzes}>
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
          <Button asChild>
            <Link to="/quizzes/create">
              <Plus className="mr-2 h-4 w-4" />
              Yeni Quiz
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex w-full flex-1 items-center gap-4">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute top-2.5 left-2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Quiz başlığı veya açıklamada ara..."
                  className="pl-8"
                  value={filters.search || ""}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                />
              </div>
              <Button
                variant={showFilters ? "default" : "outline"}
                onClick={() => setShowFilters(!showFilters)}
                className="whitespace-nowrap"
              >
                <Filter className="mr-2 h-4 w-4" />
                {showFilters ? "Filtreleri Gizle" : "Filtrele"}
                {hasActiveFilters && (
                  <Badge
                    variant="secondary"
                    className="ml-2 flex h-5 w-5 items-center justify-center p-0"
                  >
                    !
                  </Badge>
                )}
              </Button>
            </div>
          </div>

          {showFilters && (
            <QuizFilters
              filters={filters}
              onFiltersChange={setFilters}
              availableTopics={availableTopics}
              availableLessons={availableLessons}
            />
          )}
        </CardHeader>

        <CardContent>
          {quizzes.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mb-4 text-muted-foreground">
                {hasActiveFilters ? (
                  <>
                    <p className="mb-2 text-lg font-semibold">
                      Filtrelere uygun quiz bulunamadı
                    </p>
                    <p>Filtreleri temizleyip tekrar deneyin.</p>
                  </>
                ) : (
                  <>
                    <p className="mb-2 text-lg font-semibold">
                      Henüz quiz bulunmuyor
                    </p>
                    <p>İlk quizinizi oluşturarak başlayın.</p>
                  </>
                )}
              </div>
              {hasActiveFilters ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    setFilters({
                      sortBy: "createdAt",
                      sortOrder: "desc",
                      page: 1,
                      limit: 10,
                    })
                  }
                >
                  Filtreleri Temizle
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/admin/quizzes/create">
                    <Plus className="mr-2 h-4 w-4" />
                    Yeni Quiz Oluştur
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Başlık</TableHead>
                    <TableHead>Zorluk</TableHead>
                    <TableHead>Sorular</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>İstatistikler</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quizzes.map((quiz: Quiz) => (
                    <TableRow key={quiz._id}>
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-semibold">{quiz.title}</div>
                          {quiz.description && (
                            <div className="line-clamp-1 text-sm text-muted-foreground">
                              {quiz.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getDifficultyVariant(quiz.difficulty)}>
                          {quiz.difficulty === "easy" && "Kolay"}
                          {quiz.difficulty === "medium" && "Orta"}
                          {quiz.difficulty === "hard" && "Zor"}
                        </Badge>
                      </TableCell>
                      <TableCell>{quiz.questions.length}</TableCell>
                      <TableCell>
                        <Badge
                          variant={quiz.isPublished ? "default" : "secondary"}
                        >
                          {quiz.isPublished ? "Yayında" : "Taslak"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-1">
                            <span>Deneme:</span>
                            <span className="font-medium">
                              {quiz.stats.attemptCount || 0}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>Ortalama:</span>
                            <span className="font-medium">
                              %{quiz.stats.averageScore?.toFixed(1) || 0}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              ⋮
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to={`/quizzes/${quiz._id}/preview`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Önizleme
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link to={`/quizzes/${quiz._id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Düzenle
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDelete(quiz._id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {pagination.total} quiz içinden {(page - 1) * 10 + 1}-
                    {Math.min(page * 10, pagination.total)} arası gösteriliyor
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Önceki
                    </Button>
                    <div className="flex items-center gap-1">
                      <span className="text-sm">
                        Sayfa {page} / {pagination.pages}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === pagination.pages}
                      onClick={() => setPage(page + 1)}
                    >
                      Sonraki
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const getDifficultyVariant = (
  difficulty: string,
): "default" | "secondary" | "destructive" | "outline" => {
  switch (difficulty) {
    case "easy":
      return "default";
    case "medium":
      return "secondary";
    case "hard":
      return "destructive";
    default:
      return "outline";
  }
};
