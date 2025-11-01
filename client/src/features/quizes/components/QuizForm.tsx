// components/quizzes/QuizForm.tsx
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Quiz, QuizSettings } from "../types";
import { QuestionManager } from "./QuestionManager";

const quizFormSchema = z.object({
  title: z
    .string()
    .min(1, "Başlık gerekli")
    .max(200, "Başlık 200 karakterden az olmalı"),
  description: z
    .string()
    .max(1000, "Açıklama 1000 karakterden az olmalı")
    .optional(),
  topic: z.string().optional(),
  lesson: z.string().optional(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  xpReward: z.number().min(0, "XP ödülü pozitif olmalı"),
  settings: z.object({
    timeLimit: z.number().min(1, "Zaman sınırı pozitif olmalı"),
    questionCount: z.number().min(1, "Soru sayısı en az 1 olmalı"),
    passingScore: z
      .number()
      .min(0)
      .max(100, "Geçme puanı 0-100 arasında olmalı"),
    maxAttempts: z.number().min(0, "Maksimum deneme pozitif olmalı"),
    showCorrectAnswers: z.boolean(),
    shuffleQuestions: z.boolean(),
    shuffleOptions: z.boolean(),
  }),
  questions: z
    .array(
      z.object({
        type: z.enum([
          "multiple-choice",
          "multiple-select",
          "true-false",
          "fill-blank",
          "matching",
          "calculation",
          "ordering",
          "essay",
        ]),
        question: z.string().min(1, "Soru metni gerekli"),
        options: z
          .array(
            z.object({
              text: z.string(),
              value: z.string(),
            }),
          )
          .optional(),
        correctAnswer: z.any(),
        explanation: z.string().optional(),
        points: z.number().min(0, "Puan pozitif olmalı"),
        difficulty: z.enum(["easy", "medium", "hard"]),
        hint: z.string().optional(),
      }),
    )
    .min(1, "En az bir soru gerekli"),
});

export type QuizFormValues = z.infer<typeof quizFormSchema>;

interface QuizFormProps {
  quiz?: Quiz;
  onSubmit: (data: QuizFormValues) => void;
  isSubmitting?: boolean;
}

export function QuizForm({
  quiz,
  onSubmit,
  isSubmitting = false,
}: QuizFormProps) {
  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: quiz
      ? {
          title: quiz.title,
          description: quiz.description,
          topic: quiz.topic,
          lesson: quiz.lesson,
          difficulty: quiz.difficulty,
          xpReward: quiz.xpReward,
          settings: quiz.settings,
          questions: quiz.questions,
        }
      : {
          title: "",
          description: "",
          difficulty: "medium",
          xpReward: 100,
          settings: {
            timeLimit: 30,
            questionCount: 10,
            passingScore: 60,
            maxAttempts: 3,
            showCorrectAnswers: true,
            shuffleQuestions: false,
            shuffleOptions: false,
          },
          questions: [],
        },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Info Card */}
        <Card>
          <CardHeader>
            <CardTitle>Temel Bilgiler</CardTitle>
            <CardDescription>Quiz'in temel bilgilerini girin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Başlık *</FormLabel>
                  <FormControl>
                    <Input placeholder="Quiz başlığı" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Açıklama</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Quiz açıklaması" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zorluk</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Zorluk seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="easy">Kolay</SelectItem>
                        <SelectItem value="medium">Orta</SelectItem>
                        <SelectItem value="hard">Zor</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="xpReward"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>XP Ödülü</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Settings Card */}
        <Card>
          <CardHeader>
            <CardTitle>Ayarlar</CardTitle>
            <CardDescription>Quiz davranışını yapılandırın</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="settings.timeLimit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zaman Sınırı (dakika)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="settings.passingScore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Geçme Puanı (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="settings.maxAttempts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maksimum Deneme</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormDescription>0 = sınırsız deneme</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-3">
              <FormField
                control={form.control}
                name="settings.showCorrectAnswers"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Doğru Cevapları Göster</FormLabel>
                      <FormDescription>
                        Quiz sonunda doğru cevapları göster
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="settings.shuffleQuestions"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Soruları Karıştır</FormLabel>
                      <FormDescription>
                        Soruların sırasını rastgele karıştır
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions Management - Bu kısım daha karmaşık, temel yapıyı gösteriyorum */}
        <Card>
          <CardHeader>
            <CardTitle>Sorular</CardTitle>
            <CardDescription>
              Quiz sorularını ekleyin ve düzenleyin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QuestionManager
              questions={form.watch("questions") || []}
              onQuestionsChange={(questions) =>
                form.setValue("questions", questions)
              }
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline">
            İptal
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Kaydediliyor..." : quiz ? "Güncelle" : "Oluştur"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
