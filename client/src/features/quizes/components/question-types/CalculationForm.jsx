// components/quiz/question-types/CalculationForm.jsx
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CalculationForm = ({ currentQuestion, onQuestionChange }) => {
  const handleFormulaChange = (value) => {
    onQuestionChange("formula", value);
  };

  const handleVariableChange = (index, field, value) => {
    const newVariables = [...currentQuestion.variables];
    if (!newVariables[index]) {
      newVariables[index] = {
        symbol: "",
        value: 0,
        unit: "",
        description: "",
      };
    }
    newVariables[index] = {
      ...newVariables[index],
      [field]: field === "value" ? Number(value) : value,
    };
    onQuestionChange("variables", newVariables);
  };

  const addVariable = () => {
    const newVariables = [
      ...currentQuestion.variables,
      { symbol: "", value: 0, unit: "", description: "" },
    ];
    onQuestionChange("variables", newVariables);
  };

  const removeVariable = (index) => {
    const newVariables = currentQuestion.variables.filter(
      (_, i) => i !== index,
    );
    onQuestionChange("variables", newVariables);
  };

  return (
    <div className="space-y-6">
      {/* Formül Alanı */}
      <div>
        <Label htmlFor="formula">Formül (LaTeX veya Matematiksel İfade)</Label>
        <Textarea
          id="formula"
          value={currentQuestion.formula}
          onChange={(e) => handleFormulaChange(e.target.value)}
          placeholder="Örn: E = mc^2, F = ma, A = πr²"
          rows="2"
        />
        <p className="mt-1 text-sm text-gray-500">
          Matematiksel formülü LaTeX formatında veya düz metin olarak yazın
        </p>
      </div>

      {/* Değişkenler */}
      <div>
        <Label>Değişkenler</Label>
        <div className="mb-3 text-sm text-gray-600">
          Hesaplamada kullanılacak değişkenleri tanımlayın
        </div>

        <div className="space-y-3">
          {currentQuestion.variables.map((variable, index) => (
            <div key={index} className="space-y-2 rounded-lg border p-3">
              <div className="grid grid-cols-2 items-end gap-2 md:grid-cols-5">
                <div>
                  <Label htmlFor={`symbol-${index}`} className="text-xs">
                    Sembol
                  </Label>
                  <Input
                    id={`symbol-${index}`}
                    value={variable.symbol}
                    onChange={(e) =>
                      handleVariableChange(index, "symbol", e.target.value)
                    }
                    placeholder="m, v, t..."
                    className="text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor={`value-${index}`} className="text-xs">
                    Değer
                  </Label>
                  <Input
                    id={`value-${index}`}
                    type="number"
                    value={variable.value}
                    onChange={(e) =>
                      handleVariableChange(index, "value", e.target.value)
                    }
                    placeholder="0"
                    className="text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor={`unit-${index}`} className="text-xs">
                    Birim
                  </Label>
                  <Input
                    id={`unit-${index}`}
                    value={variable.unit}
                    onChange={(e) =>
                      handleVariableChange(index, "unit", e.target.value)
                    }
                    placeholder="kg, m/s..."
                    className="text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor={`description-${index}`} className="text-xs">
                    Açıklama
                  </Label>
                  <Input
                    id={`description-${index}`}
                    value={variable.description}
                    onChange={(e) =>
                      handleVariableChange(index, "description", e.target.value)
                    }
                    placeholder="Kütle, hız..."
                    className="text-sm"
                  />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => removeVariable(index)}
                  title="Değişkeni Sil"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addVariable}
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            Değişken Ekle
          </Button>
        </div>
      </div>

      {/* Hesaplama Önizleme */}
      {currentQuestion.formula && (
        <div className="rounded-lg bg-gray-50 p-3">
          <Label className="text-sm font-medium">Formül Önizleme</Label>
          <div className="mt-2 rounded border bg-white p-2">
            <code className="text-sm">{currentQuestion.formula}</code>
          </div>
          {currentQuestion.variables.length > 0 && (
            <div className="mt-3">
              <Label className="text-sm font-medium">Değişkenler</Label>
              <div className="mt-1 space-y-1">
                {currentQuestion.variables.map((variable, index) => (
                  <div key={index} className="text-sm text-gray-600">
                    <code>{variable.symbol}</code> = {variable.value}{" "}
                    {variable.unit}
                    {variable.description && ` (${variable.description})`}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CalculationForm;
