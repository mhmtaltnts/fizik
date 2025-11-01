// components/quiz/sections/QuizSettingsSection.jsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const QuizSettingsSection = ({
  settings,
  onSettingsChange,
  onSettingsCheckboxChange,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quiz Ayarları</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="timeLimit">Süre Limiti (dakika)</Label>
            <Input
              id="timeLimit"
              type="number"
              name="timeLimit"
              value={settings.timeLimit || ""}
              onChange={(e) => onSettingsChange("timeLimit", e.target.value)}
              placeholder="Sınırsız"
              min="1"
            />
            <p className="mt-1 text-xs text-gray-500">
              Boş bırakırsanız sınırsız olur
            </p>
          </div>

          <div>
            <Label htmlFor="passingScore">Geçme Puanı (%)</Label>
            <Input
              id="passingScore"
              type="number"
              name="passingScore"
              value={settings.passingScore}
              onChange={(e) => onSettingsChange("passingScore", e.target.value)}
              min="0"
              max="100"
              required
            />
          </div>

          <div>
            <Label htmlFor="maxAttempts">Maksimum Deneme Sayısı</Label>
            <Input
              id="maxAttempts"
              type="number"
              name="maxAttempts"
              value={settings.maxAttempts}
              onChange={(e) => onSettingsChange("maxAttempts", e.target.value)}
              min="1"
              required
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="showCorrectAnswers"
              checked={settings.showCorrectAnswers}
              onCheckedChange={(checked) =>
                onSettingsCheckboxChange("showCorrectAnswers", checked)
              }
            />
            <Label htmlFor="showCorrectAnswers">Doğru Cevapları Göster</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="randomizeQuestions"
              checked={settings.randomizeQuestions}
              onCheckedChange={(checked) =>
                onSettingsCheckboxChange("randomizeQuestions", checked)
              }
            />
            <Label htmlFor="randomizeQuestions">Soruları Karıştır</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="randomizeOptions"
              checked={settings.randomizeOptions}
              onCheckedChange={(checked) =>
                onSettingsCheckboxChange("randomizeOptions", checked)
              }
            />
            <Label htmlFor="randomizeOptions">Seçenekleri Karıştır</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuizSettingsSection;
