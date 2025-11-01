import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGetQuizzesQuery,
  useDeleteQuizMutation,
} from "../../store/api/quizApiSlice";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

const QuizList = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    difficulty: "",
    isPublished: "",
    topicId: "",
    lessonId: "",
  });

  const { data, isLoading, error } = useGetQuizzesQuery({
    page,
    limit: 10,
    ...filters,
  });

  const [deleteQuiz] = useDeleteQuizMutation();

  const handleDelete = async (id) => {
    if (window.confirm("Bu quiz'i silmek istediğinize emin misiniz?")) {
      try {
        await deleteQuiz(id).unwrap();
      } catch (err) {
        console.error("Quiz silinirken hata:", err);
      }
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-red-600">Hata: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Yönetimi</h1>
          <p className="mt-2 text-gray-600">
            Tüm quizleri görüntüleyin ve yönetin
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/quizzes/create")}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          Yeni Quiz Oluştur
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 rounded-lg bg-white p-6 shadow-md">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-600" />
          <h2 className="text-lg font-semibold">Filtreler</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Quiz ara..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filters.difficulty}
            onChange={(e) => handleFilterChange("difficulty", e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tüm Zorluklar</option>
            <option value="easy">Kolay</option>
            <option value="medium">Orta</option>
            <option value="hard">Zor</option>
          </select>
          <select
            value={filters.isPublished}
            onChange={(e) => handleFilterChange("isPublished", e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tüm Durumlar</option>
            <option value="true">Yayınlanan</option>
            <option value="false">Taslak</option>
          </select>
          <button
            onClick={() =>
              setFilters({
                search: "",
                difficulty: "",
                isPublished: "",
                topicId: "",
                lessonId: "",
              })
            }
            className="rounded-lg border border-gray-300 px-4 py-2 transition hover:bg-gray-50"
          >
            Filtreleri Temizle
          </button>
        </div>
      </div>

      {/* Quiz List */}
      <div className="grid grid-cols-1 gap-6">
        {data?.data?.map((quiz) => (
          <div
            key={quiz._id}
            className="rounded-lg bg-white p-6 shadow-md transition hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-3">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {quiz.title}
                  </h3>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      quiz.difficulty === "easy"
                        ? "bg-green-100 text-green-800"
                        : quiz.difficulty === "medium"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {quiz.difficulty === "easy"
                      ? "Kolay"
                      : quiz.difficulty === "medium"
                        ? "Orta"
                        : "Zor"}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      quiz.isPublished
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {quiz.isPublished ? "Yayında" : "Taslak"}
                  </span>
                </div>
                <p className="mb-4 text-gray-600">{quiz.description}</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  <span>📝 {quiz.settings?.questionCount || 0} Soru</span>
                  <span>⏱️ {quiz.settings?.timeLimit || "Sınırsız"} dk</span>
                  <span>✅ Geçme: %{quiz.settings?.passingScore || 60}</span>
                  <span>🎯 XP: {quiz.xpReward || 20}</span>
                  <span>📊 {quiz.stats?.attemptCount || 0} Deneme</span>
                  {quiz.stats?.averageScore > 0 && (
                    <span>
                      ⭐ Ort. Puan: %{Math.round(quiz.stats.averageScore)}
                    </span>
                  )}
                </div>
              </div>
              <div className="ml-4 flex gap-2">
                <button
                  onClick={() => navigate(`/quiz/${quiz._id}`)}
                  className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                  title="Detayları Gör"
                >
                  <Eye className="h-5 w-5" />
                </button>
                <button
                  onClick={() => navigate(`/quiz/edit/${quiz._id}`)}
                  className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                  title="Düzenle"
                >
                  <Edit className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleDelete(quiz._id)}
                  className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                  title="Sil"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {data?.pagination && data.pagination.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 px-4 py-2 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Önceki
          </button>
          <span className="px-4 py-2 text-gray-600">
            Sayfa {page} / {data.pagination.pages}
          </span>
          <button
            onClick={() =>
              setPage((p) => Math.min(data.pagination.pages, p + 1))
            }
            disabled={page === data.pagination.pages}
            className="rounded-lg border border-gray-300 px-4 py-2 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Sonraki
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizList;
