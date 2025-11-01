// components/quiz/question-types/OrderingForm.jsx
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const OrderingForm = ({ currentQuestion, onQuestionChange }) => {
  const handleSequenceItemChange = (index, value) => {
    const newSequence = [...currentQuestion.sequence];
    newSequence[index] = value;
    onQuestionChange("sequence", newSequence);
  };

  const addSequenceItem = () => {
    const newSequence = [...currentQuestion.sequence, ""];
    onQuestionChange("sequence", newSequence);
  };

  const removeSequenceItem = (index) => {
    if (currentQuestion.sequence.length <= 1) {
      alert("En az 1 sıralama öğesi olmalıdır");
      return;
    }
    const newSequence = currentQuestion.sequence.filter((_, i) => i !== index);
    onQuestionChange("sequence", newSequence);
  };

  return (
    <div className="space-y-4">
      <Label>Sıralama Öğeleri (Doğru Sırada)</Label>
      <div className="mb-2 text-sm text-gray-600">
        Öğeleri doğru sırada girin. Kullanıcılar bu sırayı tahmin etmeye
        çalışacak.
      </div>

      <div className="space-y-2">
        {currentQuestion.sequence.map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-2 rounded-lg border p-3"
          >
            <span className="w-6 text-center text-sm font-medium text-gray-600">
              {index + 1}.
            </span>
            <Input
              value={item}
              onChange={(e) => handleSequenceItemChange(index, e.target.value)}
              placeholder={`Öğe ${index + 1}`}
              className="flex-1"
            />
            {currentQuestion.sequence.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => removeSequenceItem(index)}
                title="Öğeyi Sil"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={addSequenceItem}
          className="w-full"
        >
          <Plus className="mr-2 h-4 w-4" />
          Sıralama Öğesi Ekle
        </Button>
      </div>
    </div>
  );
};

export default OrderingForm;
