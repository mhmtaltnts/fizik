// components/quiz/question-types/MultipleChoiceForm.jsx
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const MultipleChoiceForm = ({
  currentQuestion,
  onQuestionChange,
  onQuestionInputChange,
}) => {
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

  const handleCorrectAnswerChange = (value) => {
    const newOptions = currentQuestion.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === parseInt(value),
    }));
    onQuestionChange("options", newOptions);
  };

  const handleMultipleSelectChange = (index, checked) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = {
      ...newOptions[index],
      isCorrect: checked,
    };
    onQuestionChange("options", newOptions);
  };

  const isMultipleSelect = currentQuestion.type === "multiple-select";

  // RadioGroup için mevcut doğru cevabın index'ini bul
  const currentCorrectAnswer = currentQuestion.options.findIndex(
    (opt) => opt.isCorrect,
  );

  return (
    <div className="space-y-4">
      <Label>Seçenekler</Label>

      {!isMultipleSelect && (
        <div className="mb-2 text-sm text-gray-600">
          Lütfen doğru cevabı seçin (sadece bir seçenek)
        </div>
      )}

      {isMultipleSelect && (
        <div className="mb-2 text-sm text-gray-600">
          Birden fazla doğru cevap seçebilirsiniz
        </div>
      )}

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
                {isMultipleSelect ? (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`correct-${index}`}
                      checked={option.isCorrect}
                      onCheckedChange={(checked) =>
                        handleMultipleSelectChange(index, checked)
                      }
                    />
                    <Label htmlFor={`correct-${index}`} className="text-sm">
                      Doğru
                    </Label>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id={`correct-${index}`}
                      name="correctOption"
                      checked={option.isCorrect}
                      onChange={() =>
                        handleCorrectAnswerChange(index.toString())
                      }
                      className="h-4 w-4 text-blue-600"
                    />
                    <Label
                      htmlFor={`correct-${index}`}
                      className="cursor-pointer text-sm"
                    >
                      Doğru
                    </Label>
                  </div>
                )}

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

      {/* Alternatif RadioGroup kullanımı (isteğe bağlı) */}
      {!isMultipleSelect && (
        <div className="mt-4 rounded-lg bg-gray-50 p-3">
          <Label className="mb-2 block text-sm font-medium">
            Doğru Cevabı Seçin:
          </Label>
          <RadioGroup
            value={currentCorrectAnswer.toString()}
            onValueChange={handleCorrectAnswerChange}
            className="space-y-2"
          >
            {currentQuestion.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={index.toString()}
                  id={`radio-${index}`}
                />
                <Label
                  htmlFor={`radio-${index}`}
                  className="cursor-pointer text-sm"
                >
                  {String.fromCharCode(65 + index)}.{" "}
                  {option.text || `Seçenek ${String.fromCharCode(65 + index)}`}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      )}
    </div>
  );
};

export default MultipleChoiceForm;
