import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateQuizMutation } from "../../store/api/quizApiSlice";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";

const QuizCreate = () => {
  const navigate = useNavigate();
  const [createQuiz, { isLoading }] = useCreateQuizMutation();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    topic: "",
    lesson: "",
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
      { text: "", isCorrect: false, explanation: "" },
      { text: "", isCorrect: false, explanation: "" },
    ],
    correctAnswer: "",
    explanation: "",
    hint: "",
    difficulty: "medium",
    points: 1,
    formula: "",
    variables: [],
    image: "",
    diagram: "",
    matchingPairs: [{ left: "", right: "" }],
    sequence: [],
  });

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
    if (currentQuestion.options.length >= 6) {
      alert("Maksimum 6 seçenek ekleyebilirsiniz");
      return;
    }
    setCurrentQuestion((prev) => ({
      ...prev,
      options: [
        ...prev.options,
        { text: "", isCorrect: false, explanation: "" },
      ],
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

  // For multiple-select questions
  const handleMultipleSelectChange = (index) => {
    setCurrentQuestion((prev) => {
      const newOptions = [...prev.options];
      newOptions[index] = {
        ...newOptions[index],
        isCorrect: !newOptions[index].isCorrect,
      };
      return { ...prev, options: newOptions };
    });
  };

  // For calculation questions - variables
  const handleVariableChange = (index, field, value) => {
    setCurrentQuestion((prev) => {
      const newVariables = [...prev.variables];
      if (!newVariables[index]) {
        newVariables[index] = {
          symbol: "",
          value: 0,
          unit: "",
          description: "",
        };
      }
      newVariables[index] = {
        ...newVariables[index],
        [field]: field === "value" ? Number(value) : value,
      };
      return { ...prev, variables: newVariables };
    });
  };

  const addVariable = () => {
    setCurrentQuestion((prev) => ({
      ...prev,
      variables: [
        ...prev.variables,
        { symbol: "", value: 0, unit: "", description: "" },
      ],
    }));
  };

  const removeVariable = (index) => {
    setCurrentQuestion((prev) => ({
      ...prev,
      variables: prev.variables.filter((_, i) => i !== index),
    }));
  };

  // For matching questions
  const handleMatchingPairChange = (index, field, value) => {
    setCurrentQuestion((prev) => {
      const newPairs = [...prev.matchingPairs];
      newPairs[index] = {
        ...newPairs[index],
        [field]: value,
      };
      return { ...prev, matchingPairs: newPairs };
    });
  };

  const addMatchingPair = () => {
    setCurrentQuestion((prev) => ({
      ...prev,
      matchingPairs: [...prev.matchingPairs, { left: "", right: "" }],
    }));
  };

  const removeMatchingPair = (index) => {
    if (currentQuestion.matchingPairs.length <= 1) {
      alert("En az 1 eşleşme çifti olmalıdır");
      return;
    }
    setCurrentQuestion((prev) => ({
      ...prev,
      matchingPairs: prev.matchingPairs.filter((_, i) => i !== index),
    }));
  };

  // For ordering questions
  const handleSequenceItemChange = (index, value) => {
    setCurrentQuestion((prev) => {
      const newSequence = [...prev.sequence];
      newSequence[index] = value;
      return { ...prev, sequence: newSequence };
    });
  };

  const addSequenceItem = () => {
    setCurrentQuestion((prev) => ({
      ...prev,
      sequence: [...prev.sequence, ""],
    }));
  };

  const removeSequenceItem = (index) => {
    if (currentQuestion.sequence.length <= 1) {
      alert("En az 1 sıralama öğesi olmalıdır");
      return;
    }
    setCurrentQuestion((prev) => ({
      ...prev,
      sequence: prev.sequence.filter((_, i) => i !== index),
    }));
  };

  const addQuestion = () => {
    if (!currentQuestion.question.trim()) {
      alert("Lütfen soru metnini girin");
      return;
    }

    const newQuestion = { ...currentQuestion };

    // Prepare question data based on type
    switch (currentQuestion.type) {
      case "multiple-choice":
        const correctOptionIndex = currentQuestion.options.findIndex(
          (opt) => opt.isCorrect,
        );
        if (correctOptionIndex === -1) {
          alert("Lütfen doğru cevabı işaretleyin");
          return;
        }
        newQuestion.correctAnswer = correctOptionIndex;
        break;

      case "multiple-select":
        const correctOptions = currentQuestion.options
          .map((opt, index) => (opt.isCorrect ? index : -1))
          .filter((index) => index !== -1);
        if (correctOptions.length === 0) {
          alert("Lütfen en az bir doğru cevap işaretleyin");
          return;
        }
        newQuestion.correctAnswer = correctOptions;
        break;

      case "true-false":
        if (!currentQuestion.correctAnswer) {
          alert("Lütfen doğru cevabı seçin");
          return;
        }
        newQuestion.correctAnswer = currentQuestion.correctAnswer === "true";
        break;

      case "fill-blank":
        if (!currentQuestion.correctAnswer.trim()) {
          alert("Lütfen doğru cevabı girin");
          return;
        }
        break;

      case "matching":
        const incompletePairs = currentQuestion.matchingPairs.filter(
          (pair) => !pair.left.trim() || !pair.right.trim(),
        );
        if (incompletePairs.length > 0) {
          alert("Lütfen tüm eşleşme çiftlerini doldurun");
          return;
        }
        newQuestion.correctAnswer = currentQuestion.matchingPairs;
        break;

      case "ordering":
        const emptySequence = currentQuestion.sequence.filter(
          (item) => !item.trim(),
        );
        if (emptySequence.length > 0) {
          alert("Lütfen tüm sıralama öğelerini doldurun");
          return;
        }
        newQuestion.correctAnswer = currentQuestion.sequence;
        break;

      case "calculation":
        if (!currentQuestion.formula.trim()) {
          alert("Lütfen formülü girin");
          return;
        }
        // Calculate correct answer based on formula and variables
        // This is a simplified version - you might want more complex calculation logic
        newQuestion.correctAnswer = currentQuestion.formula;
        break;

      case "essay":
        // For essay questions, correctAnswer might be a model answer or null
        newQuestion.correctAnswer = currentQuestion.correctAnswer || "";
        break;

      default:
        break;
    }

    // Clean up unnecessary fields based on question type
    const cleanQuestion = { ...newQuestion };
    if (!["multiple-choice", "multiple-select"].includes(cleanQuestion.type)) {
      delete cleanQuestion.options;
    }
    if (cleanQuestion.type !== "calculation") {
      delete cleanQuestion.formula;
      delete cleanQuestion.variables;
    }
    if (cleanQuestion.type !== "matching") {
      delete cleanQuestion.matchingPairs;
    }
    if (cleanQuestion.type !== "ordering") {
      delete cleanQuestion.sequence;
    }

    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, cleanQuestion],
      settings: {
        ...prev.settings,
        questionCount: prev.questions.length + 1,
      },
    }));

    // Reset question form
    resetQuestionForm();
  };

  const resetQuestionForm = () => {
    setCurrentQuestion({
      type: "multiple-choice",
      question: "",
      options: [
        { text: "", isCorrect: false, explanation: "" },
        { text: "", isCorrect: false, explanation: "" },
      ],
      correctAnswer: "",
      explanation: "",
      hint: "",
      difficulty: "medium",
      points: 1,
      formula: "",
      variables: [],
      image: "",
      diagram: "",
      matchingPairs: [{ left: "", right: "" }],
      sequence: [],
    });
  };

  const removeQuestion = (index) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
      settings: {
        ...prev.settings,
        questionCount: prev.questions.length - 1,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("Lütfen quiz başlığını girin");
      return;
    }

    if (formData.questions.length === 0) {
      alert("En az bir soru eklemelisiniz");
      return;
    }

    try {
      await createQuiz(formData).unwrap();
      navigate("/quiz");
    } catch (err) {
      console.error("Quiz oluşturma hatası:", err);
      alert("Quiz oluşturulurken bir hata oluştu");
    }
  };

  const getQuestionTypeLabel = (type) => {
    const types = {
      "multiple-choice": "Çoktan Seçmeli",
      "multiple-select": "Çoklu Seçim",
      "true-false": "Doğru/Yanlış",
      "fill-blank": "Boşluk Doldurma",
      matching: "Eşleştirme",
      ordering: "Sıralama",
      calculation: "Hesaplama",
      essay: "Açık Uçlu",
    };
    return types[type] || type;
  };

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
          <h1 className="text-3xl font-bold text-gray-900">
            Yeni Quiz Oluştur
          </h1>
          <p className="mt-1 text-gray-600">
            Quiz bilgilerini ve sorularını ekleyin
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
                  Konu ID
                </label>
                <input
                  type="text"
                  name="topic"
                  value={formData.topic}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  placeholder="Topic ID"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Ders ID
                </label>
                <input
                  type="text"
                  name="lesson"
                  value={formData.lesson}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  placeholder="Lesson ID"
                />
              </div>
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
                  className="flex items-start gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="rounded bg-blue-600 px-2 py-1 text-sm font-medium text-white">
                        Soru {index + 1}
                      </span>
                      <span className="rounded bg-gray-200 px-2 py-1 text-xs text-gray-700">
                        {getQuestionTypeLabel(q.type)}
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
                    </div>
                    <p className="font-medium text-gray-900">{q.question}</p>
                    {q.options && (
                      <div className="mt-2 ml-4 space-y-1">
                        {q.options.map((opt, i) => (
                          <div key={i} className="text-sm text-gray-600">
                            {String.fromCharCode(65 + i)}. {opt.text}
                            {opt.isCorrect && (
                              <span className="ml-2 font-medium text-green-600">
                                ✓
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {q.formula && (
                      <div className="mt-2">
                        <span className="text-sm font-medium text-gray-700">
                          Formül:{" "}
                        </span>
                        <code className="rounded bg-gray-100 px-2 py-1 text-sm">
                          {q.formula}
                        </code>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeQuestion(index)}
                    className="flex-shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                    title="Soruyu Sil"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Yeni Soru Ekleme */}
          <div className="border-t pt-6">
            <h3 className="mb-4 text-lg font-semibold">Yeni Soru Ekle</h3>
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
                    <option value="multiple-select">Çoklu Seçim</option>
                    <option value="true-false">Doğru/Yanlış</option>
                    <option value="fill-blank">Boşluk Doldurma</option>
                    <option value="matching">Eşleştirme</option>
                    <option value="ordering">Sıralama</option>
                    <option value="calculation">Hesaplama</option>
                    <option value="essay">Açık Uçlu</option>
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
              {(currentQuestion.type === "multiple-choice" ||
                currentQuestion.type === "multiple-select") && (
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    Seçenekler
                  </label>
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex gap-2">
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
                              type={
                                currentQuestion.type === "multiple-select"
                                  ? "checkbox"
                                  : "radio"
                              }
                              name={
                                currentQuestion.type === "multiple-select"
                                  ? `option-${index}`
                                  : "correctOption"
                              }
                              checked={option.isCorrect}
                              onChange={() =>
                                currentQuestion.type === "multiple-select"
                                  ? handleMultipleSelectChange(index)
                                  : setCurrentQuestion((prev) => ({
                                      ...prev,
                                      options: prev.options.map((opt, i) => ({
                                        ...opt,
                                        isCorrect: i === index,
                                      })),
                                    }))
                              }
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
                        <div>
                          <input
                            type="text"
                            value={option.explanation}
                            onChange={(e) =>
                              handleOptionChange(
                                index,
                                "explanation",
                                e.target.value,
                              )
                            }
                            placeholder="Seçenek açıklaması (opsiyonel)"
                            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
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

              {/* Calculation Questions */}
              {currentQuestion.type === "calculation" && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Formül (LaTeX)
                    </label>
                    <input
                      type="text"
                      value={currentQuestion.formula}
                      onChange={(e) =>
                        setCurrentQuestion((prev) => ({
                          ...prev,
                          formula: e.target.value,
                        }))
                      }
                      placeholder="Örn: E = mc^2"
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-3 block text-sm font-medium text-gray-700">
                      Değişkenler
                    </label>
                    <div className="space-y-3">
                      {currentQuestion.variables.map((variable, index) => (
                        <div
                          key={index}
                          className="grid grid-cols-2 gap-2 md:grid-cols-5"
                        >
                          <input
                            type="text"
                            value={variable.symbol}
                            onChange={(e) =>
                              handleVariableChange(
                                index,
                                "symbol",
                                e.target.value,
                              )
                            }
                            placeholder="Sembol"
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="number"
                            value={variable.value}
                            onChange={(e) =>
                              handleVariableChange(
                                index,
                                "value",
                                e.target.value,
                              )
                            }
                            placeholder="Değer"
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="text"
                            value={variable.unit}
                            onChange={(e) =>
                              handleVariableChange(
                                index,
                                "unit",
                                e.target.value,
                              )
                            }
                            placeholder="Birim"
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="text"
                            value={variable.description}
                            onChange={(e) =>
                              handleVariableChange(
                                index,
                                "description",
                                e.target.value,
                              )
                            }
                            placeholder="Açıklama"
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 md:col-span-2"
                          />
                          <button
                            type="button"
                            onClick={() => removeVariable(index)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            title="Değişkeni Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addVariable}
                        className="flex items-center gap-2 rounded-lg px-4 py-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Plus className="h-4 w-4" />
                        Değişken Ekle
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Matching Questions */}
              {currentQuestion.type === "matching" && (
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    Eşleşme Çiftleri
                  </label>
                  <div className="space-y-3">
                    {currentQuestion.matchingPairs.map((pair, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <input
                          type="text"
                          value={pair.left}
                          onChange={(e) =>
                            handleMatchingPairChange(
                              index,
                              "left",
                              e.target.value,
                            )
                          }
                          placeholder={`Sol ${index + 1}`}
                          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-gray-500">→</span>
                        <input
                          type="text"
                          value={pair.right}
                          onChange={(e) =>
                            handleMatchingPairChange(
                              index,
                              "right",
                              e.target.value,
                            )
                          }
                          placeholder={`Sağ ${index + 1}`}
                          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        />
                        {currentQuestion.matchingPairs.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMatchingPair(index)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            title="Çifti Sil"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addMatchingPair}
                      className="flex items-center gap-2 rounded-lg px-4 py-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Plus className="h-5 w-5" />
                      Eşleşme Çifti Ekle
                    </button>
                  </div>
                </div>
              )}

              {/* Ordering Questions */}
              {currentQuestion.type === "ordering" && (
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    Sıralama Öğeleri (Doğru Sırada)
                  </label>
                  <div className="space-y-2">
                    {currentQuestion.sequence.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="w-6 text-sm font-medium text-gray-600">
                          {index + 1}.
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            handleSequenceItemChange(index, e.target.value)
                          }
                          placeholder={`Öğe ${index + 1}`}
                          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        />
                        {currentQuestion.sequence.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSequenceItem(index)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            title="Öğeyi Sil"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addSequenceItem}
                      className="flex items-center gap-2 rounded-lg px-4 py-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Plus className="h-5 w-5" />
                      Sıralama Öğesi Ekle
                    </button>
                  </div>
                </div>
              )}

              {/* Essay Questions */}
              {currentQuestion.type === "essay" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Model Cevap (Opsiyonel)
                  </label>
                  <textarea
                    value={currentQuestion.correctAnswer}
                    onChange={(e) =>
                      setCurrentQuestion((prev) => ({
                        ...prev,
                        correctAnswer: e.target.value,
                      }))
                    }
                    rows="4"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="Model cevabı yazın (opsiyonel)..."
                  />
                </div>
              )}

              {/* Medya Alanları */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Görsel URL (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={currentQuestion.image}
                    onChange={(e) =>
                      setCurrentQuestion((prev) => ({
                        ...prev,
                        image: e.target.value,
                      }))
                    }
                    placeholder="https://example.com/image.jpg"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Diyagram URL (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={currentQuestion.diagram}
                    onChange={(e) =>
                      setCurrentQuestion((prev) => ({
                        ...prev,
                        diagram: e.target.value,
                      }))
                    }
                    placeholder="https://example.com/diagram.jpg"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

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
                onClick={addQuestion}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700"
              >
                <Plus className="h-5 w-5" />
                Soruyu Listeye Ekle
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
            disabled={isLoading || formData.questions.length === 0}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-5 w-5" />
            {isLoading ? "Kaydediliyor..." : "Quiz'i Kaydet"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuizCreate;
