// pages/quizzes/create.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useCreateQuizMutation } from "./apiSlice/quizApiSlice";
import { QuizForm } from "./components/QuizForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QuizFormValues } from "./components/QuizForm";

export default function CreateQuizPage() {
  const navigate = useNavigate();
  const [createQuiz, { isLoading }] = useCreateQuizMutation();

  const handleSubmit = async (data: QuizFormValues) => {
    try {
      await createQuiz(data).unwrap();
      navigate("/quizzes");
    } catch (error) {
      console.error("Quiz oluşturulurken hata:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Yeni Quiz Oluştur</h1>
        <p className="text-muted-foreground">Yeni bir quiz oluşturun</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quiz Bilgileri</CardTitle>
          <CardDescription>
            Quiz'in temel bilgilerini ve ayarlarını girin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <QuizForm onSubmit={handleSubmit} isSubmitting={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
