// components/quiz/question-types/EssayForm.jsx
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const EssayForm = ({ currentQuestion, onQuestionChange }) => {
  const handleCorrectAnswerChange = (value) => {
    onQuestionChange("correctAnswer", value);
  };

  return (
    <div className="space-y-4">
      <Label htmlFor="correctAnswer">Model Cevap (Opsiyonel)</Label>
      <Textarea
        id="correctAnswer"
        value={currentQuestion.correctAnswer}
        onChange={(e) => handleCorrectAnswerChange(e.target.value)}
        rows="4"
        placeholder="Model cevabı yazın (opsiyonel)..."
      />
    </div>
  );
};

export default EssayForm;
