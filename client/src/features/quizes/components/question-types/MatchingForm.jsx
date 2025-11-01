// components/quiz/question-types/MatchingForm.jsx
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MatchingForm = ({ currentQuestion, onQuestionChange }) => {
  const handlePairChange = (index, field, value) => {
    const newPairs = [...currentQuestion.matchingPairs];
    newPairs[index] = {
      ...newPairs[index],
      [field]: value,
    };
    onQuestionChange("matchingPairs", newPairs);
  };

  const addPair = () => {
    const newPairs = [
      ...currentQuestion.matchingPairs,
      { left: "", right: "" },
    ];
    onQuestionChange("matchingPairs", newPairs);
  };

  const removePair = (index) => {
    if (currentQuestion.matchingPairs.length <= 1) {
      alert("En az 1 eşleşme çifti olmalıdır");
      return;
    }
    const newPairs = currentQuestion.matchingPairs.filter(
      (_, i) => i !== index,
    );
    onQuestionChange("matchingPairs", newPairs);
  };

  return (
    <div className="space-y-4">
      <Label>Eşleşme Çiftleri</Label>
      <div className="mb-2 text-sm text-gray-600">
        Sol taraf soruyu, sağ taraf doğru cevabı temsil eder
      </div>

      <div className="space-y-3">
        {currentQuestion.matchingPairs.map((pair, index) => (
          <div
            key={index}
            className="flex items-center gap-3 rounded-lg border p-3"
          >
            <div className="flex-1">
              <Label
                htmlFor={`left-${index}`}
                className="text-xs text-gray-500"
              >
                Soru {index + 1}
              </Label>
              <Input
                id={`left-${index}`}
                value={pair.left}
                onChange={(e) =>
                  handlePairChange(index, "left", e.target.value)
                }
                placeholder={`Sol ${index + 1}`}
              />
            </div>

            <span className="mt-5 text-gray-500">→</span>

            <div className="flex-1">
              <Label
                htmlFor={`right-${index}`}
                className="text-xs text-gray-500"
              >
                Cevap {index + 1}
              </Label>
              <Input
                id={`right-${index}`}
                value={pair.right}
                onChange={(e) =>
                  handlePairChange(index, "right", e.target.value)
                }
                placeholder={`Sağ ${index + 1}`}
              />
            </div>

            {currentQuestion.matchingPairs.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => removePair(index)}
                title="Çifti Sil"
                className="mt-5"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={addPair}
          className="w-full"
        >
          <Plus className="mr-2 h-4 w-4" />
          Eşleşme Çifti Ekle
        </Button>
      </div>
    </div>
  );
};

export default MatchingForm;
