// components/quiz/question-types/MultipleSelectForm.jsx
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const MultipleSelectForm = ({ currentQuestion, onQuestionChange }) => {
  const handleOptionChange = (index, field, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = {
      ...newOptions[index],
      [field]: value,
    };
    onQuestionChange("options", newOptions);
  };

  const addOption = () => {
    if (currentQuestion.options.length >= 6) {
      alert("Maksimum 6 seçenek ekleyebilirsiniz");
      return;
    }
    const newOptions = [
      ...currentQuestion.options,
      { text: "", isCorrect: false, explanation: "" },
    ];
    onQuestionChange("options", newOptions);
  };

  const removeOption = (index) => {
    if (currentQuestion.options.length <= 2) {
      alert("En az 2 seçenek olmalıdır");
      return;
    }
    const newOptions = currentQuestion.options.filter((_, i) => i !== index);
    onQuestionChange("options", newOptions);
  };

  const handleCorrectAnswerChange = (index, checked) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = {
      ...newOptions[index],
      isCorrect: checked,
    };
    onQuestionChange("options", newOptions);
  };

  return (
    <div className="space-y-4">
      <Label>Seçenekler</Label>

      <div className="mb-2 text-sm text-gray-600">
        Birden fazla doğru cevap seçebilirsiniz. En az bir doğru cevap
        işaretleyin.
      </div>

      <div className="space-y-3">
        {currentQuestion.options.map((option, index) => (
          <div key={index} className="space-y-2 rounded-lg border p-3">
            <div className="flex items-start gap-2">
              <div className="flex-1 space-y-2">
                <Input
                  value={option.text}
                  onChange={(e) =>
                    handleOptionChange(index, "text", e.target.value)
                  }
                  placeholder={`Seçenek ${String.fromCharCode(65 + index)}`}
                />
                <Input
                  value={option.explanation}
                  onChange={(e) =>
                    handleOptionChange(index, "explanation", e.target.value)
                  }
                  placeholder="Seçenek açıklaması (opsiyonel)"
                  className="text-sm"
                />
              </div>

              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`correct-${index}`}
                    checked={option.isCorrect}
                    onCheckedChange={(checked) =>
                      handleCorrectAnswerChange(index, checked)
                    }
                  />
                  <Label htmlFor={`correct-${index}`} className="text-sm">
                    Doğru
                  </Label>
                </div>

                {currentQuestion.options.length > 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removeOption(index)}
                    title="Seçeneği Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}

        {currentQuestion.options.length < 6 && (
          <Button
            type="button"
            variant="outline"
            onClick={addOption}
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            Seçenek Ekle
          </Button>
        )}
      </div>

      {/* Doğru cevapların özeti */}
      {currentQuestion.options.some((opt) => opt.isCorrect) && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3">
          <Label className="text-sm font-medium text-green-800">
            Seçilen Doğru Cevaplar:
          </Label>
          <div className="mt-1 space-y-1">
            {currentQuestion.options
              .filter((opt) => opt.isCorrect)
              .map((opt, index) => (
                <div key={index} className="text-sm text-green-700">
                  • {opt.text || "Boş seçenek"}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultipleSelectForm;
