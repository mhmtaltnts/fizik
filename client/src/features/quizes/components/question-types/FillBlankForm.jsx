// components/quiz/question-types/FillBlankForm.jsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FillBlankForm = ({ currentQuestion, onQuestionChange }) => {
  const handleCorrectAnswerChange = (value) => {
    onQuestionChange("correctAnswer", value);
  };

  return (
    <div className="space-y-4">
      <Label htmlFor="correctAnswer">Doğru Cevap</Label>
      <Input
        id="correctAnswer"
        type="text"
        value={currentQuestion.correctAnswer}
        onChange={(e) => handleCorrectAnswerChange(e.target.value)}
        placeholder="Doğru cevabı yazın..."
      />
      <p className="text-sm text-gray-500">
        Not: Büyük/küçük harf duyarlı değildir
      </p>
    </div>
  );
};

export default FillBlankForm;
