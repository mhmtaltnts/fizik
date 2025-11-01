// pages/quizzes/[id]/edit.tsx
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuiz } from "./hooks/useQuizzes";
import { useUpdateQuizMutation } from "./apiSlice/quizApiSlice";
import { QuizForm } from "./components/QuizForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function EditQuizPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { quiz, isLoading } = useQuiz(id!);
  const [updateQuiz, { isLoading: isUpdating }] = useUpdateQuizMutation();

  const handleSubmit = async (data: any) => {
    try {
      await updateQuiz({ id: id!, ...data }).unwrap();
      navigate("/quizzes");
    } catch (error) {
      console.error("Quiz güncellenirken hata:", error);
    }
  };

  if (isLoading) {
    return <div>Yükleniyor...</div>;
  }

  if (!quiz) {
    return <div>Quiz bulunamadı</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/quizzes")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Quiz Düzenle</h1>
          <p className="text-muted-foreground">{quiz.title}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quiz Bilgileri</CardTitle>
          <CardDescription>
            Quiz bilgilerini ve ayarlarını güncelleyin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <QuizForm
            quiz={quiz}
            onSubmit={handleSubmit}
            isSubmitting={isUpdating}
          />
        </CardContent>
      </Card>
    </div>
  );
}
