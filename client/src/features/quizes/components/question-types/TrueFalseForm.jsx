// components/quiz/question-types/TrueFalseForm.jsx
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const TrueFalseForm = ({ currentQuestion, onQuestionChange }) => {
  const handleCorrectAnswerChange = (value) => {
    onQuestionChange("correctAnswer", value);
  };

  return (
    <div className="space-y-4">
      <Label>Doğru Cevap</Label>
      <RadioGroup
        value={currentQuestion.correctAnswer}
        onValueChange={handleCorrectAnswerChange}
        className="flex gap-4"
      >
        <div className="flex flex-1 cursor-pointer items-center space-x-2 rounded-lg border p-4">
          <RadioGroupItem value="true" id="true" />
          <Label
            htmlFor="true"
            className="flex-1 cursor-pointer text-lg font-medium"
          >
            Doğru
          </Label>
        </div>
        <div className="flex flex-1 cursor-pointer items-center space-x-2 rounded-lg border p-4">
          <RadioGroupItem value="false" id="false" />
          <Label
            htmlFor="false"
            className="flex-1 cursor-pointer text-lg font-medium"
          >
            Yanlış
          </Label>
        </div>
      </RadioGroup>
    </div>
  );
};

export default TrueFalseForm;
