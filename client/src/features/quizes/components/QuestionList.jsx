// components/quiz/QuestionList.jsx
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const QuestionList = ({ questions, onRemoveQuestion }) => {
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

  if (questions.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 space-y-3">
      {questions.map((q, index) => (
        <div
          key={index}
          className="flex items-start gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4"
        >
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="secondary">Soru {index + 1}</Badge>
              <Badge variant="outline">{getQuestionTypeLabel(q.type)}</Badge>
              <Badge
                variant={
                  q.difficulty === "easy"
                    ? "default"
                    : q.difficulty === "medium"
                      ? "secondary"
                      : "destructive"
                }
              >
                {q.difficulty === "easy"
                  ? "Kolay"
                  : q.difficulty === "medium"
                    ? "Orta"
                    : "Zor"}
              </Badge>
              <Badge
                variant="outline"
                className="bg-purple-100 text-purple-800"
              >
                {q.points} Puan
              </Badge>
            </div>
            <p className="font-medium text-gray-900">{q.question}</p>
            {q.options && (
              <div className="mt-2 ml-4 space-y-1">
                {q.options.map((opt, i) => (
                  <div key={i} className="text-sm text-gray-600">
                    {String.fromCharCode(65 + i)}. {opt.text}
                    {opt.isCorrect && (
                      <span className="ml-2 font-medium text-green-600">✓</span>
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
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onRemoveQuestion(index)}
            title="Soruyu Sil"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};

export default QuestionList;
