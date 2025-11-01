// components/quizzes/QuestionManager.tsx
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, GripVertical, Eye } from "lucide-react";
import { QuestionForm } from "./QuestionForm";
import { Question, QuestionFormValues } from "../types";

interface QuestionManagerProps {
  questions: Question[];
  onQuestionsChange: (questions: Question[]) => void;
}

export function QuestionManager({
  questions,
  onQuestionsChange,
}: QuestionManagerProps) {
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "add" | "edit">("list");

  const handleAddQuestion = (questionData: QuestionFormValues) => {
    const newQuestion: Question = {
      ...questionData,
      _id: `question_${Date.now()}`,
      order: questions.length,
    };

    const updatedQuestions = [...questions, newQuestion];
    onQuestionsChange(updatedQuestions);
    setIsAddingQuestion(false);
    setViewMode("list");
  };

  const handleEditQuestion = (questionData: QuestionFormValues) => {
    if (!editingQuestion) return;

    const updatedQuestions = questions.map((q) =>
      q._id === editingQuestion._id
        ? { ...editingQuestion, ...questionData }
        : q,
    );

    onQuestionsChange(updatedQuestions);
    setEditingQuestion(null);
    setViewMode("list");
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (window.confirm("Bu soruyu silmek istediğinizden emin misiniz?")) {
      const updatedQuestions = questions.filter((q) => q._id !== questionId);
      onQuestionsChange(updatedQuestions);
    }
  };

  const getQuestionTypeText = (type: string) => {
    const types = {
      "multiple-choice": "Çoktan Seçmeli",
      "multiple-select": "Çoklu Seçim",
      "true-false": "Doğru/Yanlış",
      "fill-blank": "Boşluk Doldurma",
      essay: "Açık Uçlu",
      matching: "Eşleştirme",
      calculation: "Hesaplama",
      ordering: "Sıralama",
    };
    return types[type as keyof typeof types] || type;
  };

  const getDifficultyVariant = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "default";
      case "medium":
        return "secondary";
      case "hard":
        return "destructive";
      default:
        return "outline";
    }
  };

  // View mode değişikliği için useEffect ekleyelim
  React.useEffect(() => {
    if (editingQuestion) {
      setViewMode("edit");
    } else if (isAddingQuestion) {
      setViewMode("add");
    }
  }, [editingQuestion, isAddingQuestion]);

  if (viewMode === "add" || viewMode === "edit") {
    return (
      <Card>
        <CardContent className="pt-6">
          <QuestionForm
            question={editingQuestion || undefined}
            onSubmit={editingQuestion ? handleEditQuestion : handleAddQuestion}
            onCancel={() => {
              setEditingQuestion(null);
              setIsAddingQuestion(false);
              setViewMode("list");
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* İstatistikler */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{questions.length}</div>
            <p className="text-sm text-muted-foreground">Toplam Soru</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {questions.reduce((sum, q) => sum + q.points, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Toplam Puan</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {questions.filter((q) => q.difficulty === "easy").length}
            </div>
            <p className="text-sm text-muted-foreground">Kolay Soru</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {questions.filter((q) => q.difficulty === "hard").length}
            </div>
            <p className="text-sm text-muted-foreground">Zor Soru</p>
          </CardContent>
        </Card>
      </div>

      {/* Soru Listesi */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Sorular</CardTitle>
              <CardDescription>
                Quiz için soruları ekleyin ve düzenleyin
              </CardDescription>
            </div>
            <Button onClick={() => setViewMode("add")}>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Soru
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {questions.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mb-4 text-muted-foreground">
                <p className="mb-2 text-lg font-semibold">
                  Henüz soru eklenmemiş
                </p>
                <p>İlk sorunuzu ekleyerek başlayın</p>
              </div>
              <Button onClick={() => setViewMode("add")}>
                <Plus className="mr-2 h-4 w-4" />
                İlk Soruyu Ekle
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, index) => (
                <div
                  key={question._id}
                  className="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex flex-1 items-center gap-3">
                    <GripVertical className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground" />

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-3">
                        <Badge variant="outline" className="flex-shrink-0">
                          {index + 1}
                        </Badge>
                        <h4 className="line-clamp-2 flex-1 text-sm font-semibold">
                          {question.question}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Badge
                          variant={getDifficultyVariant(question.difficulty)}
                        >
                          {question.difficulty === "easy" && "Kolay"}
                          {question.difficulty === "medium" && "Orta"}
                          {question.difficulty === "hard" && "Zor"}
                        </Badge>

                        <Badge variant="outline">
                          {getQuestionTypeText(question.type)}
                        </Badge>

                        <Badge variant="outline">{question.points} puan</Badge>

                        {question.hint && (
                          <Badge
                            variant="outline"
                            className="flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" />
                            İpucu
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingQuestion(question);
                        setViewMode("edit");
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteQuestion(question._id!)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
