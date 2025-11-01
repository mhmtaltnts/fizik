import { useNavigate, useParams } from "react-router-dom";
import {
  useGetQuizQuery,
  useGetQuizResultsQuery,
} from "../../store/api/quizApiSlice";
import {
  ArrowLeft,
  Edit,
  Clock,
  Target,
  Award,
  BarChart2,
  Users,
} from "lucide-react";

const QuizDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: quizData, isLoading: isLoadingQuiz } = useGetQuizQuery(id);
  const { data: resultsData, isLoading: isLoadingResults } =
    useGetQuizResultsQuery(id);

  if (isLoadingQuiz) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!quizData?.data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-red-600">Quiz bulunamadı</div>
      </div>
    );
  }

  const quiz = quizData.data;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/quiz")}
            className="rounded-lg p-2 transition hover:bg-gray-100"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <div className="mb-2 flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">{quiz.title}</h1>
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
            <p className="text-gray-600">{quiz.description}</p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/quiz/edit/${id}`)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
        >
          <Edit className="h-5 w-5" />
          Düzenle
        </button>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow-md">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Süre</p>
              <p className="text-2xl font-bold text-gray-900">
                {quiz.settings?.timeLimit
                  ? `${quiz.settings.timeLimit} dk`
                  : "Sınırsız"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3">
              <Target className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Geçme Puanı</p>
              <p className="text-2xl font-bold text-gray-900">
                %{quiz.settings?.passingScore || 60}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3">
              <Award className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">XP Ödülü</p>
              <p className="text-2xl font-bold text-gray-900">
                {quiz.xpReward || 20}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-3">
              <Users className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Toplam Deneme</p>
              <p className="text-2xl font-bold text-gray-900">
                {quiz.stats?.attemptCount || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Settings */}
      <div className="mb-8 rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
          <BarChart2 className="h-6 w-6" />
          Quiz Ayarları
        </h2>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
          <div>
            <p className="mb-1 text-sm text-gray-600">Soru Sayısı</p>
            <p className="text-lg font-semibold text-gray-900">
              {quiz.settings?.questionCount || 0} Soru
            </p>
          </div>
          <div>
            <p className="mb-1 text-sm text-gray-600">Maksimum Deneme</p>
            <p className="text-lg font-semibold text-gray-900">
              {quiz.settings?.maxAttempts || 3} Deneme
            </p>
          </div>
          <div>
            <p className="mb-1 text-sm text-gray-600">Ortalama Puan</p>
            <p className="text-lg font-semibold text-gray-900">
              {quiz.stats?.averageScore
                ? `%${Math.round(quiz.stats.averageScore)}`
                : "Henüz yok"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-sm text-gray-600">Başarı Oranı</p>
            <p className="text-lg font-semibold text-gray-900">
              {quiz.stats?.successRate
                ? `%${Math.round(quiz.stats.successRate)}`
                : "Henüz yok"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-sm text-gray-600">Ort. Tamamlanma Süresi</p>
            <p className="text-lg font-semibold text-gray-900">
              {quiz.stats?.averageCompletionTime
                ? `${Math.round(quiz.stats.averageCompletionTime / 60)} dk`
                : "Henüz yok"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-sm text-gray-600">Doğru Cevapları Göster</p>
            <p className="text-lg font-semibold text-gray-900">
              {quiz.settings?.showCorrectAnswers ? "Evet" : "Hayır"}
            </p>
          </div>
        </div>
      </div>

      {/* Questions */}
      <div className="mb-8 rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-6 text-xl font-semibold">
          Sorular ({quiz.questions?.length || 0})
        </h2>
        <div className="space-y-6">
          {quiz.questions?.map((question, index) => (
            <div key={index} className="border-b pb-6 last:border-b-0">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="font-semibold text-gray-900">
                      Soru {index + 1}:
                    </span>
                    <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                      {question.type}
                    </span>
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        question.difficulty === "easy"
                          ? "bg-green-100 text-green-800"
                          : question.difficulty === "medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {question.difficulty === "easy"
                        ? "Kolay"
                        : question.difficulty === "medium"
                          ? "Orta"
                          : "Zor"}
                    </span>
                    <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                      {question.points || 1} Puan
                    </span>
                  </div>
                  <p className="mb-3 font-medium text-gray-900">
                    {question.question}
                  </p>

                  {/* Multiple Choice Options */}
                  {question.type === "multiple-choice" && question.options && (
                    <div className="ml-4 space-y-2">
                      {question.options.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          className={`flex items-center gap-2 rounded-lg p-3 ${
                            option.isCorrect ||
                            optIndex === question.correctAnswer
                              ? "border border-green-200 bg-green-50"
                              : "bg-gray-50"
                          }`}
                        >
                          <span className="font-medium text-gray-700">
                            {String.fromCharCode(65 + optIndex)}.
                          </span>
                          <span className="text-gray-900">{option.text}</span>
                          {(option.isCorrect ||
                            optIndex === question.correctAnswer) && (
                            <span className="ml-auto text-sm font-medium text-green-600">
                              ✓ Doğru Cevap
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* True/False */}
                  {question.type === "true-false" && (
                    <div className="ml-4">
                      <span className="rounded border border-green-200 bg-green-50 px-3 py-1 font-medium text-green-700">
                        Doğru Cevap:{" "}
                        {question.correctAnswer === "true" ||
                        question.correctAnswer === true
                          ? "Doğru"
                          : "Yanlış"}
                      </span>
                    </div>
                  )}

                  {/* Fill Blank */}
                  {question.type === "fill-blank" && (
                    <div className="ml-4">
                      <span className="rounded border border-green-200 bg-green-50 px-3 py-1 font-medium text-green-700">
                        Doğru Cevap: {question.correctAnswer}
                      </span>
                    </div>
                  )}

                  {/* Explanation and Hint */}
                  {(question.explanation || question.hint) && (
                    <div className="mt-3 ml-4 space-y-2">
                      {question.explanation && (
                        <div className="rounded-lg bg-blue-50 p-3">
                          <p className="mb-1 text-sm font-medium text-blue-900">
                            Açıklama:
                          </p>
                          <p className="text-sm text-blue-800">
                            {question.explanation}
                          </p>
                        </div>
                      )}
                      {question.hint && (
                        <div className="rounded-lg bg-yellow-50 p-3">
                          <p className="mb-1 text-sm font-medium text-yellow-900">
                            İpucu:
                          </p>
                          <p className="text-sm text-yellow-800">
                            {question.hint}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Results */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-6 text-xl font-semibold">Son Denemeler</h2>
        {isLoadingResults ? (
          <div className="flex justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
          </div>
        ) : resultsData?.data?.length > 0 ? (
          <div className="space-y-4">
            {resultsData.data.map((result) => (
              <div
                key={result._id}
                className="flex items-center justify-between rounded-lg bg-gray-50 p-4"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {result.user?.name || "Kullanıcı"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(result.createdAt).toLocaleDateString("tr-TR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Puan</p>
                    <p className="text-lg font-bold text-gray-900">
                      %{result.score}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Doğru</p>
                    <p className="text-lg font-bold text-gray-900">
                      {result.correctAnswers}/{result.totalQuestions}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Süre</p>
                    <p className="text-lg font-bold text-gray-900">
                      {Math.round(result.totalTime / 60)} dk
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                      result.isPassed
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {result.isPassed ? "Geçti" : "Kaldı"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-gray-500">
            Henüz deneme yapılmamış
          </p>
        )}
      </div>
    </div>
  );
};

export default QuizDetail;
