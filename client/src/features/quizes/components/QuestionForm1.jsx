// components/quiz/QuestionForm.jsx
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import MultipleChoiceForm from "./question-types/MultipleChoiceForm";
import MultipleSelectForm from "./question-types/MultipleSelectForm";
import TrueFalseForm from "./question-types/TrueFalseForm";
import FillBlankForm from "./question-types/FillBlankForm";
import MatchingForm from "./question-types/MatchingForm";
import OrderingForm from "./question-types/OrderingForm";
import CalculationForm from "./question-types/CalculationForm";
import EssayForm from "./question-types/EssayForm";

const QuestionForm = ({
  currentQuestion,
  onCurrentQuestionChange,
  onAddQuestion,
}) => {
  const handleQuestionChange = (field, value) => {
    onCurrentQuestionChange((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleQuestionInputChange = (e) => {
    const { name, value } = e.target;
    handleQuestionChange(name, value);
  };

  const handleTypeChange = (type) => {
    handleQuestionChange("type", type);
    // Çoklu seçim tipi seçildiğinde options'ı sıfırla
    if (type === "multiple-select") {
      handleQuestionChange("options", [
        { text: "", isCorrect: false, explanation: "" },
        { text: "", isCorrect: false, explanation: "" },
      ]);
    }
  };

  const handleAddQuestion = () => {
    onAddQuestion(currentQuestion);
  };

  const renderQuestionForm = () => {
    const commonProps = {
      currentQuestion,
      onQuestionChange: handleQuestionChange,
      onQuestionInputChange: handleQuestionInputChange,
    };

    switch (currentQuestion.type) {
      case "multiple-choice":
        return <MultipleChoiceForm {...commonProps} />;
      case "multiple-select":
        return <MultipleSelectForm {...commonProps} />;
      case "true-false":
        return <TrueFalseForm {...commonProps} />;
      case "fill-blank":
        return <FillBlankForm {...commonProps} />;
      case "matching":
        return <MatchingForm {...commonProps} />;
      case "ordering":
        return <OrderingForm {...commonProps} />;
      case "calculation":
        return <CalculationForm {...commonProps} />;
      case "essay":
        return <EssayForm {...commonProps} />;
      default:
        return <MultipleChoiceForm {...commonProps} />;
    }
  };

  const getQuestionTypeLabel = (type) => {
    const types = {
      "multiple-choice": "Çoktan Seçmeli",
      "multiple-select": "Çoklu Seçim",
      "true-false": "Doğru/Yanlış",
      "fill-blank": "Boşluk Doldurma",
      essay: "Açık Uçlu",
      matching: "Eşleştirme",
      ordering: "Sıralama",
      calculation: "Hesaplama",
    };
    return types[type] || type;
  };

  const getQuestionTypeDescription = (type) => {
    const descriptions = {
      "multiple-choice": "Kullanıcılar listeden tek bir doğru cevap seçer",
      "multiple-select":
        "Kullanıcılar birden fazla doğru cevap işaretleyebilir",
      "true-false": "Kullanıcılar Doğru veya Yanlış seçeneğinden birini seçer",
      "fill-blank": "Kullanıcılar boş bırakılan alanı uygun kelimeyle doldurur",
      essay: "Kullanıcılar serbest metin olarak cevap yazar",
      matching:
        "Kullanıcılar sol ve sağ sütundaki öğeleri birbirleriyle eşleştirir",
      ordering: "Kullanıcılar öğeleri doğru sıralamaya dizer",
      calculation: "Matematiksel formül ve değişkenler kullanılarak çözülür",
    };
    return descriptions[type] || "Soru tipi açıklaması";
  };

  return (
    <div className="space-y-6">
      {/* Soru Tipi Seçimi */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="question-type" className="mb-2 block">
            Soru Tipi
          </Label>
          <Select value={currentQuestion.type} onValueChange={handleTypeChange}>
            <SelectTrigger id="question-type" className="w-full">
              <SelectValue placeholder="Soru tipi seçin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="multiple-choice">Çoktan Seçmeli</SelectItem>
              <SelectItem value="multiple-select">Çoklu Seçim</SelectItem>
              <SelectItem value="true-false">Doğru/Yanlış</SelectItem>
              <SelectItem value="fill-blank">Boşluk Doldurma</SelectItem>
              <SelectItem value="essay">Açık Uçlu</SelectItem>
              <SelectItem value="matching">Eşleştirme</SelectItem>
              <SelectItem value="ordering">Sıralama</SelectItem>
              <SelectItem value="calculation">Hesaplama</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Seçilen soru tipine göre açıklama */}
        {currentQuestion.type && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
            <div className="mb-1 text-sm font-medium text-blue-900">
              {getQuestionTypeLabel(currentQuestion.type)}
            </div>
            <div className="text-xs text-blue-700">
              {getQuestionTypeDescription(currentQuestion.type)}
            </div>
          </div>
        )}
      </div>

      {/* Temel Soru Bilgileri */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="difficulty">Zorluk</Label>
          <Select
            value={currentQuestion.difficulty}
            onValueChange={(value) => handleQuestionChange("difficulty", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Kolay</SelectItem>
              <SelectItem value="medium">Orta</SelectItem>
              <SelectItem value="hard">Zor</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="points">Puan</Label>
          <Input
            id="points"
            type="number"
            name="points"
            value={currentQuestion.points}
            onChange={handleQuestionInputChange}
            min="1"
          />
        </div>
      </div>

      {/* Soru Metni */}
      <div>
        <Label htmlFor="question">Soru Metni *</Label>
        <Textarea
          id="question"
          name="question"
          value={currentQuestion.question}
          onChange={handleQuestionInputChange}
          rows="3"
          required
          placeholder="Sorunuzu buraya yazın..."
        />
      </div>

      {/* Soru Tipine Özel Form */}
      {renderQuestionForm()}

      {/* Medya Alanları */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="image">Görsel URL (Opsiyonel)</Label>
          <Input
            id="image"
            type="text"
            name="image"
            value={currentQuestion.image}
            onChange={handleQuestionInputChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>
        <div>
          <Label htmlFor="diagram">Diyagram URL (Opsiyonel)</Label>
          <Input
            id="diagram"
            type="text"
            name="diagram"
            value={currentQuestion.diagram}
            onChange={handleQuestionInputChange}
            placeholder="https://example.com/diagram.jpg"
          />
        </div>
      </div>

      {/* Açıklama ve İpucu */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="explanation">Açıklama (Opsiyonel)</Label>
          <Textarea
            id="explanation"
            name="explanation"
            value={currentQuestion.explanation}
            onChange={handleQuestionInputChange}
            rows="3"
            placeholder="Cevabın açıklaması..."
          />
        </div>
        <div>
          <Label htmlFor="hint">İpucu (Opsiyonel)</Label>
          <Textarea
            id="hint"
            name="hint"
            value={currentQuestion.hint}
            onChange={handleQuestionInputChange}
            rows="3"
            placeholder="Kullanıcıya ipucu..."
          />
        </div>
      </div>

      {/* Soru Ekle Butonu */}
      <Button
        type="button"
        onClick={handleAddQuestion}
        className="w-full md:w-auto"
      >
        <Plus className="mr-2 h-4 w-4" />
        Soruyu Listeye Ekle
      </Button>
    </div>
  );
};

export default QuestionForm;
