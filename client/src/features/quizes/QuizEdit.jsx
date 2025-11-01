import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useGetQuizQuery,
  useUpdateQuizMutation,
} from "../../store/api/quizApiSlice";
import { ArrowLeft, Plus, Trash2, Save, Edit2, X } from "lucide-react";

const QuizEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: quizData, isLoading: isLoadingQuiz } = useGetQuizQuery(id);
  const [updateQuiz, { isLoading: isUpdating }] = useUpdateQuizMutation();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    difficulty: "medium",
    xpReward: 20,
    settings: {
      timeLimit: null,
      questionCount: 0,
      passingScore: 60,
      maxAttempts: 3,
      showCorrectAnswers: true,
      randomizeQuestions: true,
      randomizeOptions: true,
    },
    questions: [],
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    type: "multiple-choice",
    question: "",
    options: [
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
    ],
    correctAnswer: "",
    explanation: "",
    hint: "",
    difficulty: "medium",
    points: 1,
  });

  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    if (quizData?.data) {
      const quiz = quizData.data;
      setFormData({
        title: quiz.title || "",
        description: quiz.description || "",
        difficulty: quiz.difficulty || "medium",
        xpReward: quiz.xpReward || 20,
        settings: {
          timeLimit: quiz.settings?.timeLimit || null,
          questionCount: quiz.settings?.questionCount || 0,
          passingScore: quiz.settings?.passingScore || 60,
          maxAttempts: quiz.settings?.maxAttempts || 3,
          showCorrectAnswers: quiz.settings?.showCorrectAnswers !== false,
          randomizeQuestions: quiz.settings?.randomizeQuestions !== false,
          randomizeOptions: quiz.settings?.randomizeOptions !== false,
        },
        questions: quiz.questions || [],
      });
    }
  }, [quizData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [name]:
          type === "checkbox" ? checked : value === "" ? null : Number(value),
      },
    }));
  };

  const handleQuestionChange = (e) => {
    const { name, value } = e.target;
    setCurrentQuestion((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOptionChange = (index, field, value) => {
    setCurrentQuestion((prev) => {
      const newOptions = [...prev.options];
      newOptions[index] = {
        ...newOptions[index],
        [field]: value,
      };
      return { ...prev, options: newOptions };
    });
  };

  const addOption = () => {
    setCurrentQuestion((prev) => ({
      ...prev,
      options: [...prev.options, { text: "", isCorrect: false }],
    }));
  };

  const removeOption = (index) => {
    if (currentQuestion.options.length <= 2) {
      alert("En az 2 seçenek olmalıdır");
      return;
    }
    setCurrentQuestion((prev) => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
    }));
  };

  const editQuestion = (index) => {
    const question = formData.questions[index];
    // Mevcut soruyu düzenleme formuna yükle
    setCurrentQuestion({
      type: question.type,
      question: question.question,
      options: question.options || [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
      correctAnswer: question.correctAnswer || "",
      explanation: question.explanation || "",
      hint: question.hint || "",
      difficulty: question.difficulty || "medium",
      points: question.points || 1,
    });
    setEditingIndex(index);
    // Scroll to form
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const saveQuestion = () => {
    if (!currentQuestion.question.trim()) {
      alert("Lütfen soru metnini girin");
      return;
    }

    const newQuestion = { ...currentQuestion };

    // Tip bazlı validasyon
    if (currentQuestion.type === "multiple-choice") {
      const correctOption = currentQuestion.options.findIndex(
        (opt) => opt.isCorrect,
      );
      if (correctOption === -1) {
        alert("Lütfen doğru cevabı işaretleyin");
        return;
      }
      newQuestion.correctAnswer = correctOption;
    } else if (currentQuestion.type === "true-false") {
      if (!currentQuestion.correctAnswer) {
        alert("Lütfen doğru cevabı seçin");
        return;
      }
    } else if (currentQuestion.type === "fill-blank") {
      if (!currentQuestion.correctAnswer.trim()) {
        alert("Lütfen doğru cevabı girin");
        return;
      }
    }

    if (editingIndex !== null) {
      // Güncelleme modu
      setFormData((prev) => ({
        ...prev,
        questions: prev.questions.map((q, i) =>
          i === editingIndex ? newQuestion : q,
        ),
      }));
      setEditingIndex(null);
    } else {
      // Yeni ekleme modu
      setFormData((prev) => ({
        ...prev,
        questions: [...prev.questions, newQuestion],
        settings: {
          ...prev.settings,
          questionCount: prev.questions.length + 1,
        },
      }));
    }

    // Formu sıfırla
    resetQuestionForm();
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    resetQuestionForm();
  };

  const resetQuestionForm = () => {
    setCurrentQuestion({
      type: "multiple-choice",
      question: "",
      options: [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
      correctAnswer: "",
      explanation: "",
      hint: "",
      difficulty: "medium",
      points: 1,
    });
  };

  const removeQuestion = (index) => {
    if (window.confirm("Bu soruyu silmek istediğinize emin misiniz?")) {
      setFormData((prev) => ({
        ...prev,
        questions: prev.questions.filter((_, i) => i !== index),
        settings: {
          ...prev.settings,
          questionCount: prev.questions.length - 1,
        },
      }));
      // Eğer silinen soru düzenleniyorsa, düzenlemeyi iptal et
      if (editingIndex === index) {
        cancelEdit();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.questions.length === 0) {
      alert("En az bir soru eklemelisiniz");
      return;
    }

    try {
      await updateQuiz({ id, ...formData }).unwrap();
      navigate("/quiz");
    } catch (err) {
      console.error("Quiz güncelleme hatası:", err);
      alert("Quiz güncellenirken bir hata oluştu");
    }
  };

  if (isLoadingQuiz) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Quiz yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!quizData?.data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-xl text-red-600">Quiz bulunamadı</p>
          <button
            onClick={() => navigate("/quiz")}
            className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Quiz Listesine Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={() => navigate("/quiz")}
          className="rounded-lg p-2 transition hover:bg-gray-100"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Düzenle</h1>
          <p className="mt-1 text-gray-600">
            Quiz bilgilerini ve sorularını güncelleyin
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Genel Bilgiler */}
        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold">Genel Bilgiler</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Quiz Başlığı *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                placeholder="Örn: JavaScript Temelleri Quiz"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Açıklama
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                placeholder="Quiz hakkında kısa bir açıklama yazın..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Zorluk Seviyesi
                </label>
                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                >
                  <option value="easy">Kolay</option>
                  <option value="medium">Orta</option>
                  <option value="hard">Zor</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  XP Ödülü
                </label>
                <input
                  type="number"
                  name="xpReward"
                  value={formData.xpReward}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Ayarları */}
        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold">Quiz Ayarları</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Süre Limiti (dakika)
                </label>
                <input
                  type="number"
                  name="timeLimit"
                  value={formData.settings.timeLimit || ""}
                  onChange={handleSettingsChange}
                  placeholder="Sınırsız"
                  min="1"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Boş bırakırsanız sınırsız olur
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Geçme Puanı (%)
                </label>
                <input
                  type="number"
                  name="passingScore"
                  value={formData.settings.passingScore}
                  onChange={handleSettingsChange}
                  min="0"
                  max="100"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Maksimum Deneme Sayısı
                </label>
                <input
                  type="number"
                  name="maxAttempts"
                  value={formData.settings.maxAttempts}
                  onChange={handleSettingsChange}
                  min="1"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="showCorrectAnswers"
                  checked={formData.settings.showCorrectAnswers}
                  onChange={handleSettingsChange}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  Doğru Cevapları Göster
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="randomizeQuestions"
                  checked={formData.settings.randomizeQuestions}
                  onChange={handleSettingsChange}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Soruları Karıştır</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="randomizeOptions"
                  checked={formData.settings.randomizeOptions}
                  onChange={handleSettingsChange}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  Seçenekleri Karıştır
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Sorular */}
        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold">
            Sorular ({formData.questions.length})
          </h2>

          {/* Eklenen Sorular */}
          {formData.questions.length > 0 && (
            <div className="mb-6 space-y-3">
              {formData.questions.map((q, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-4 rounded-lg border-2 p-4 transition ${
                    editingIndex === index
                      ? "border-blue-500 bg-blue-50 shadow-md"
                      : "border-gray-200 bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={`rounded px-2 py-1 text-sm font-medium ${
                          editingIndex === index
                            ? "bg-blue-600 text-white"
                            : "bg-gray-600 text-white"
                        }`}
                      >
                        Soru {index + 1}
                      </span>
                      <span className="rounded bg-gray-200 px-2 py-1 text-xs text-gray-700">
                        {q.type === "multiple-choice"
                          ? "Çoktan Seçmeli"
                          : q.type === "true-false"
                            ? "Doğru/Yanlış"
                            : "Boşluk Doldurma"}
                      </span>
                      <span
                        className={`rounded px-2 py-1 text-xs ${
                          q.difficulty === "easy"
                            ? "bg-green-100 text-green-800"
                            : q.difficulty === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {q.difficulty === "easy"
                          ? "Kolay"
                          : q.difficulty === "medium"
                            ? "Orta"
                            : "Zor"}
                      </span>
                      <span className="rounded bg-purple-100 px-2 py-1 text-xs text-purple-800">
                        {q.points} Puan
                      </span>
                      {editingIndex === index && (
                        <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                          ✏️ Düzenleniyor
                        </span>
                      )}
                    </div>
                    <p className="mb-2 font-medium text-gray-900">
                      {q.question}
                    </p>
                    {q.type === "multiple-choice" && q.options && (
                      <div className="mt-2 ml-4 space-y-1">
                        {q.options.map((opt, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 text-sm text-gray-600"
                          >
                            <span className="font-medium">
                              {String.fromCharCode(65 + i)}.
                            </span>
                            <span>{opt.text}</span>
                            {(opt.isCorrect || i === q.correctAnswer) && (
                              <span className="font-medium text-green-600">
                                ✓ Doğru
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {q.type === "true-false" && (
                      <div className="mt-2 ml-4 text-sm">
                        <span className="text-gray-600">Doğru Cevap: </span>
                        <span className="font-medium text-green-600">
                          {q.correctAnswer === "true" ||
                          q.correctAnswer === true
                            ? "Doğru"
                            : "Yanlış"}
                        </span>
                      </div>
                    )}
                    {q.type === "fill-blank" && (
                      <div className="mt-2 ml-4 text-sm">
                        <span className="text-gray-600">Doğru Cevap: </span>
                        <span className="font-medium text-green-600">
                          {q.correctAnswer}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => editQuestion(index)}
                      className={`rounded-lg p-2 transition ${
                        editingIndex === index
                          ? "bg-blue-600 text-white"
                          : "text-blue-600 hover:bg-blue-50"
                      }`}
                      title="Düzenle"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                      title="Sil"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Soru Ekleme/Düzenleme Formu */}
          <div className="border-t pt-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {editingIndex !== null
                  ? `Soru ${editingIndex + 1}'i Düzenle`
                  : "Yeni Soru Ekle"}
              </h3>
              {editingIndex !== null && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-gray-600 transition hover:bg-gray-100"
                >
                  <X className="h-5 w-5" />
                  Düzenlemeyi İptal Et
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Soru Tipi
                  </label>
                  <select
                    name="type"
                    value={currentQuestion.type}
                    onChange={handleQuestionChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="multiple-choice">Çoktan Seçmeli</option>
                    <option value="true-false">Doğru/Yanlış</option>
                    <option value="fill-blank">Boşluk Doldurma</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Zorluk
                  </label>
                  <select
                    name="difficulty"
                    value={currentQuestion.difficulty}
                    onChange={handleQuestionChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="easy">Kolay</option>
                    <option value="medium">Orta</option>
                    <option value="hard">Zor</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Puan
                  </label>
                  <input
                    type="number"
                    name="points"
                    value={currentQuestion.points}
                    onChange={handleQuestionChange}
                    min="1"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Soru Metni *
                </label>
                <textarea
                  name="question"
                  value={currentQuestion.question}
                  onChange={handleQuestionChange}
                  rows="3"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  placeholder="Sorunuzu buraya yazın..."
                />
              </div>

              {/* Multiple Choice Options */}
              {currentQuestion.type === "multiple-choice" && (
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    Seçenekler
                  </label>
                  <div className="space-y-2">
                    {currentQuestion.options.map((option, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={option.text}
                          onChange={(e) =>
                            handleOptionChange(index, "text", e.target.value)
                          }
                          placeholder={`Seçenek ${String.fromCharCode(65 + index)}`}
                          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        />
                        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50">
                          <input
                            type="radio"
                            name="correctOption"
                            checked={option.isCorrect}
                            onChange={() => {
                              setCurrentQuestion((prev) => ({
                                ...prev,
                                options: prev.options.map((opt, i) => ({
                                  ...opt,
                                  isCorrect: i === index,
                                })),
                              }));
                            }}
                            className="h-4 w-4 text-blue-600"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            Doğru
                          </span>
                        </label>
                        {currentQuestion.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            title="Seçeneği Sil"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {currentQuestion.options.length < 6 && (
                      <button
                        type="button"
                        onClick={addOption}
                        className="flex items-center gap-2 rounded-lg px-4 py-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Plus className="h-5 w-5" />
                        Seçenek Ekle
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* True/False */}
              {currentQuestion.type === "true-false" && (
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    Doğru Cevap
                  </label>
                  <div className="flex gap-4">
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-gray-300 px-6 py-3 hover:bg-gray-50">
                      <input
                        type="radio"
                        name="trueFalseAnswer"
                        value="true"
                        checked={currentQuestion.correctAnswer === "true"}
                        onChange={(e) =>
                          setCurrentQuestion((prev) => ({
                            ...prev,
                            correctAnswer: e.target.value,
                          }))
                        }
                        className="h-5 w-5 text-blue-600"
                      />
                      <span className="text-lg font-medium text-gray-900">
                        Doğru
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-gray-300 px-6 py-3 hover:bg-gray-50">
                      <input
                        type="radio"
                        name="trueFalseAnswer"
                        value="false"
                        checked={currentQuestion.correctAnswer === "false"}
                        onChange={(e) =>
                          setCurrentQuestion((prev) => ({
                            ...prev,
                            correctAnswer: e.target.value,
                          }))
                        }
                        className="h-5 w-5 text-blue-600"
                      />
                      <span className="text-lg font-medium text-gray-900">
                        Yanlış
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Fill in the Blank */}
              {currentQuestion.type === "fill-blank" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Doğru Cevap
                  </label>
                  <input
                    type="text"
                    value={currentQuestion.correctAnswer}
                    onChange={(e) =>
                      setCurrentQuestion((prev) => ({
                        ...prev,
                        correctAnswer: e.target.value,
                      }))
                    }
                    placeholder="Doğru cevabı yazın..."
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Not: Büyük/küçük harf duyarlı değildir
                  </p>
                </div>
              )}

              {/* Explanation and Hint */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Açıklama (Opsiyonel)
                  </label>
                  <textarea
                    name="explanation"
                    value={currentQuestion.explanation}
                    onChange={handleQuestionChange}
                    rows="3"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="Cevabın açıklaması..."
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    İpucu (Opsiyonel)
                  </label>
                  <textarea
                    name="hint"
                    value={currentQuestion.hint}
                    onChange={handleQuestionChange}
                    rows="3"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="Kullanıcıya ipucu..."
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={saveQuestion}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700"
              >
                <Save className="h-5 w-5" />
                {editingIndex !== null
                  ? "Değişiklikleri Kaydet"
                  : "Soruyu Listeye Ekle"}
              </button>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end gap-4 pb-8">
          <button
            type="button"
            onClick={() => navigate("/quiz")}
            className="rounded-lg border border-gray-300 px-6 py-3 font-medium transition hover:bg-gray-50"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={isUpdating || formData.questions.length === 0}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-5 w-5" />
            {isUpdating ? "Güncelleniyor..." : "Değişiklikleri Kaydet"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuizEdit;
