import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetQuizQuery,
  useStartQuizMutation,
  useSubmitQuizMutation,
} from "../../store/api/quizApi";
import { QuizQuestion as QuizQuestionType, QuizAnswer } from "../../types";

const QuizTaker: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const { data: quiz, isLoading } = useGetQuizQuery(id!);
  const [startQuiz] = useStartQuizMutation();
  const [submitQuiz] = useSubmitQuizMutation();

  // Quiz başlatma
  const handleStartQuiz = async () => {
    try {
      await startQuiz(id!).unwrap();
      setStartTime(new Date());

      // Süre sınırı varsa timer başlat
      if (quiz?.data.settings.timeLimit) {
        setTimeLeft(quiz.data.settings.timeLimit * 60);
      }
    } catch (error) {
      console.error("Quiz başlatılamadı:", error);
    }
  };

  // Cevap kaydetme
  const handleAnswerChange = (questionIndex: number, answer: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: answer,
    }));
  };

  // Quiz gönderme
  const handleSubmitQuiz = async () => {
    if (!startTime) return;

    const quizAnswers: QuizAnswer[] = Object.entries(answers).map(
      ([index, userAnswer]) => ({
        questionIndex: parseInt(index),
        userAnswer,
        correctAnswer: quiz?.data.questions[parseInt(index)].correctAnswer,
        isCorrect:
          userAnswer === quiz?.data.questions[parseInt(index)].correctAnswer,
        points:
          userAnswer === quiz?.data.questions[parseInt(index)].correctAnswer
            ? quiz?.data.questions[parseInt(index)].points || 1
            : 0,
        timeSpent: 0,
      }),
    );

    try {
      const result = await submitQuiz({
        id: id!,
        answers: quizAnswers,
      }).unwrap();

      navigate(`/quiz/${id}/result/${result.data._id}`);
    } catch (error) {
      console.error("Quiz gönderilemedi:", error);
    }
  };

  if (isLoading) return <div>Quiz yükleniyor...</div>;
  if (!quiz) return <div>Quiz bulunamadı</div>;

  const currentQuestion = quiz.data.questions[currentQuestionIndex];

  return (
    <div className="mx-auto max-w-4xl p-6">
      {/* Quiz Header */}
      <div className="mb-6 rounded-lg bg-white p-6 shadow-md">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{quiz.data.title}</h1>
          {timeLeft && (
            <div className="text-lg font-semibold text-red-600">
              Kalan Süre: {Math.floor(timeLeft / 60)}:{timeLeft % 60}
            </div>
          )}
        </div>

        {/* İlerleme Çubuğu */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600">
            <span>
              Soru {currentQuestionIndex + 1} / {quiz.data.questions.length}
            </span>
            <span>
              {Object.keys(answers).length} / {quiz.data.questions.length}{" "}
              Cevaplandı
            </span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-blue-600"
              style={{
                width: `${((currentQuestionIndex + 1) / quiz.data.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Quiz Sorusu */}
      {startTime ? (
        <div className="rounded-lg bg-white p-6 shadow-md">
          <div className="mb-4">
            <h2 className="mb-4 text-xl font-semibold">
              {currentQuestion.question}
            </h2>

            {/* Çoktan Seçmeli Sorular */}
            {currentQuestion.type === "multiple-choice" && (
              <div className="space-y-3">
                {currentQuestion.options?.map((option, index) => (
                  <label
                    key={index}
                    className="flex cursor-pointer items-center space-x-3"
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestionIndex}`}
                      value={option}
                      checked={answers[currentQuestionIndex] === option}
                      onChange={(e) =>
                        handleAnswerChange(currentQuestionIndex, e.target.value)
                      }
                      className="text-blue-600"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            )}

            {/* Doğru/Yanlış Sorular */}
            {currentQuestion.type === "true-false" && (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center space-x-3">
                  <input
                    type="radio"
                    name={`question-${currentQuestionIndex}`}
                    value="true"
                    checked={answers[currentQuestionIndex] === "true"}
                    onChange={(e) =>
                      handleAnswerChange(currentQuestionIndex, e.target.value)
                    }
                  />
                  <span>Doğru</span>
                </label>
                <label className="flex cursor-pointer items-center space-x-3">
                  <input
                    type="radio"
                    name={`question-${currentQuestionIndex}`}
                    value="false"
                    checked={answers[currentQuestionIndex] === "false"}
                    onChange={(e) =>
                      handleAnswerChange(currentQuestionIndex, e.target.value)
                    }
                  />
                  <span>Yanlış</span>
                </label>
              </div>
            )}
          </div>

          {/* Navigasyon Butonları */}
          <div className="mt-6 flex justify-between">
            <button
              onClick={() =>
                setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
              }
              disabled={currentQuestionIndex === 0}
              className="rounded bg-gray-300 px-4 py-2 text-gray-700 disabled:opacity-50"
            >
              Önceki Soru
            </button>

            <div className="space-x-3">
              {currentQuestionIndex < quiz.data.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                  className="rounded bg-blue-600 px-4 py-2 text-white"
                >
                  Sonraki Soru
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="rounded bg-green-600 px-4 py-2 text-white"
                >
                  Quizi Bitir
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        // Quiz Başlatma Ekranı
        <div className="rounded-lg bg-white p-6 text-center shadow-md">
          <h2 className="mb-4 text-xl font-semibold">Quiz Başlamaya Hazır</h2>
          <p className="mb-4 text-gray-600">{quiz.data.description}</p>

          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="rounded bg-gray-50 p-3">
              <div className="font-semibold">Soru Sayısı</div>
              <div>{quiz.data.settings.questionCount}</div>
            </div>
            <div className="rounded bg-gray-50 p-3">
              <div className="font-semibold">Süre Sınırı</div>
              <div>
                {quiz.data.settings.timeLimit
                  ? `${quiz.data.settings.timeLimit} dakika`
                  : "Sınırsız"}
              </div>
            </div>
            <div className="rounded bg-gray-50 p-3">
              <div className="font-semibold">Geçme Puanı</div>
              <div>%{quiz.data.settings.passingScore}</div>
            </div>
            <div className="rounded bg-gray-50 p-3">
              <div className="font-semibold">Maksimum Deneme</div>
              <div>{quiz.data.settings.maxAttempts}</div>
            </div>
          </div>

          <button
            onClick={handleStartQuiz}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
          >
            Quize Başla
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizTaker;
