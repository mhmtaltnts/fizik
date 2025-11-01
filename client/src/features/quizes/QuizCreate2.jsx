// components/quiz/QuizCreate.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateQuizMutation } from "./apiSlice/quizApiSlice";
import QuizHeader from "./components/QuizHeader";
import GeneralInfoSection from "./components/GeneralInfoSection";
import QuizSettingsSection from "./components/QuizSettingsSection";
import QuestionsSection from "./components/QuestionsSection";
import ActionButtons from "./components/ActionButtons";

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

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSettingsChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [name]: value === "" ? null : Number(value),
      },
    }));
  };

  const handleSettingsCheckboxChange = (name, checked) => {
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [name]: checked,
      },
    }));
  };

  const addQuestion = (newQuestion) => {
    if (!newQuestion.question.trim()) {
      alert("Lütfen soru metnini girin");
      return;
    }

    const processedQuestion = processQuestionData(newQuestion);
    if (!processedQuestion) return;

    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, processedQuestion],
      settings: {
        ...prev.settings,
        questionCount: prev.questions.length + 1,
      },
    }));

    resetQuestionForm();
  };

  const processQuestionData = (question) => {
    const newQuestion = { ...question };

    switch (question.type) {
      case "multiple-choice":
        const correctOptionIndex = question.options.findIndex(
          (opt) => opt.isCorrect,
        );
        if (correctOptionIndex === -1) {
          alert("Lütfen doğru cevabı işaretleyin");
          return null;
        }
        newQuestion.correctAnswer = correctOptionIndex;
        break;

      case "multiple-select":
        const correctOptions = question.options
          .map((opt, index) => (opt.isCorrect ? index : -1))
          .filter((index) => index !== -1);
        if (correctOptions.length === 0) {
          alert("Lütfen en az bir doğru cevap işaretleyin");
          return null;
        }
        newQuestion.correctAnswer = correctOptions;
        break;

      case "true-false":
        if (!question.correctAnswer) {
          alert("Lütfen doğru cevabı seçin");
          return null;
        }
        newQuestion.correctAnswer = question.correctAnswer === "true";
        break;

      case "fill-blank":
        if (!question.correctAnswer.trim()) {
          alert("Lütfen doğru cevabı girin");
          return null;
        }
        break;

      case "matching":
        const incompletePairs = question.matchingPairs.filter(
          (pair) => !pair.left.trim() || !pair.right.trim(),
        );
        if (incompletePairs.length > 0) {
          alert("Lütfen tüm eşleşme çiftlerini doldurun");
          return null;
        }
        newQuestion.correctAnswer = question.matchingPairs;
        break;

      case "ordering":
        const emptySequence = question.sequence.filter((item) => !item.trim());
        if (emptySequence.length > 0) {
          alert("Lütfen tüm sıralama öğelerini doldurun");
          return null;
        }
        newQuestion.correctAnswer = question.sequence;
        break;

      case "calculation":
        if (!question.formula.trim()) {
          alert("Lütfen formülü girin");
          return null;
        }
        newQuestion.correctAnswer = question.formula;
        break;

      case "essay":
        newQuestion.correctAnswer = question.correctAnswer || "";
        break;

      default:
        break;
    }

    // Clean up unnecessary fields
    return cleanQuestionFields(newQuestion);
  };

  const cleanQuestionFields = (question) => {
    const cleanQuestion = { ...question };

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

    return cleanQuestion;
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

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <QuizHeader />

      <form onSubmit={handleSubmit} className="space-y-8">
        <GeneralInfoSection
          formData={formData}
          onInputChange={handleInputChange}
        />

        <QuizSettingsSection
          settings={formData.settings}
          onSettingsChange={handleSettingsChange}
          onSettingsCheckboxChange={handleSettingsCheckboxChange}
        />

        <QuestionsSection
          questions={formData.questions}
          currentQuestion={currentQuestion}
          onCurrentQuestionChange={setCurrentQuestion}
          onAddQuestion={addQuestion}
          onRemoveQuestion={removeQuestion}
        />

        <ActionButtons
          isLoading={isLoading}
          hasQuestions={formData.questions.length > 0}
          onCancel={() => navigate("/quiz")}
        />
      </form>
    </div>
  );
};

export default QuizCreate;
