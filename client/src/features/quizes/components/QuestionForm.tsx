// components/quizzes/QuestionForm.tsx
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, GripVertical, Eye, EyeOff } from "lucide-react";
import { Question, Option, QuestionFormValues } from "../types";

const questionFormSchema = z.object({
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
  question: z.string().min(1, "Soru metni gereklidir"),
  options: z
    .array(
      z.object({
        text: z.string().min(1, "Seçenek metni gereklidir"),
        value: z.string().min(1, "Seçenek değeri gereklidir"),
        isCorrect: z.boolean().optional(),
      }),
    )
    .optional(),
  correctAnswer: z.any(),
  explanation: z.string().optional(),
  points: z.number().min(0, "Puan pozitif olmalıdır"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  hint: z.string().optional(),
});

type QuestionFormSchemaType = z.infer<typeof questionFormSchema>;

interface QuestionFormProps {
  question?: Question;
  onSubmit: (data: QuestionFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function QuestionForm({ question, onSubmit, onCancel, isSubmitting = false }: QuestionFormProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [options, setOptions] = useState<Option[]>(question?.options || []);
  const [correctAnswers, setCorrectAnswers] = useState<any[]>([]);

  const form = useForm<QuestionFormSchemaType>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: question ? {
      type: question.type,
      question: question.question,
      options: question.options,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation || '',
      points: question.points,
      difficulty: question.difficulty,
      hint: question.hint || '',
    } : {
      type: 'multiple-choice',
      question: '',
      options: [],
      correctAnswer: '',
      explanation: '',
      points: 1,
      difficulty: 'medium',
      hint: '',
    },
  });

  const questionType = form.watch('type');

  // Seçenekleri yönet
  const addOption = () => {
    const newOption: Option = {
      text: '',
      value: `option_${Date.now()}`,
      isCorrect: false,
    };
    const updatedOptions = [...options, newOption];
    setOptions(updatedOptions);
    form.setValue('options', updatedOptions);
  };

  const updateOption = (index: number, field: keyof Option, value: any) => {
    const updatedOptions = [...options];
    updatedOptions[index] = { ...updatedOptions[index], [field]: value };
    setOptions(updatedOptions);
    form.setValue('options', updatedOptions);
  };

  const removeOption = (index: number) => {
    const updatedOptions = options.filter((_, i) => i !== index);
    setOptions(updatedOptions);
    form.setValue('options', updatedOptions);
  };

  // Doğru cevabı yönet
  const handleCorrectAnswerChange = (value: any) => {
    if (questionType === 'multiple-select') {
      const currentAnswers = Array.isArray(correctAnswers) ? correctAnswers : [];
      const newAnswers = currentAnswers.includes(value)
        ? currentAnswers.filter((v: any) => v !== value)
        : [...currentAnswers, value];
      setCorrectAnswers(newAnswers);
      form.setValue('correctAnswer', newAnswers);
    } else {
      form.setValue('correctAnswer', value);
    }
  };

  const handleSubmit = (data: QuestionFormSchemaType) => {
    // Form verisini QuestionFormValues formatına dönüştür
    const submitData: QuestionFormValues = {
      type: data.type,
      question: data.question,
      options: data.options || [],
      correctAnswer: data.correctAnswer,
      explanation: data.explanation || '',
      points: data.points,
      difficulty: data.difficulty,
      hint: data.hint || '',
    };
    onSubmit(submitData);
  };

  // Soru tipine göre varsayılan seçenekleri oluştur
  useEffect(() => {
    if (!question && options.length === 0) {
      const defaultOptions: Option[] = [];
      
      switch (questionType) {
        case 'multiple-choice':
        case 'multiple-select':
          defaultOptions.push(
            { text: '', value: 'option_1', isCorrect: false },
            { text: '', value: 'option_2', isCorrect: false },
            { text: '', value: 'option_3', isCorrect: false },
            { text: '', value: 'option_4', isCorrect: false }
          );
          break;
        case 'true-false':
          defaultOptions.push(
            { text: 'Doğru', value: 'true', isCorrect: false },
            { text: 'Yanlış', value: 'false', isCorrect: false }
          );
          break;
      }
      
      if (defaultOptions.length > 0) {
        setOptions(defaultOptions);
        form.setValue('options', defaultOptions);
      }
    }
  }, [questionType, question, form]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">
            {question ? "Soruyu Düzenle" : "Yeni Soru Ekle"}
          </h3>
          <p className="text-sm text-muted-foreground">
            {questionType === "multiple-choice" &&
              "Tek doğru cevaplı çoktan seçmeli soru"}
            {questionType === "multiple-select" &&
              "Birden fazla doğru cevaplı soru"}
            {questionType === "true-false" && "Doğru/Yanlış sorusu"}
            {questionType === "fill-blank" && "Boşluk doldurma sorusu"}
            {questionType === "essay" && "Açık uçlu essay sorusu"}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowPreview(!showPreview)}
        >
          {showPreview ? (
            <EyeOff className="mr-2 h-4 w-4" />
          ) : (
            <Eye className="mr-2 h-4 w-4" />
          )}
          {showPreview ? "Düzenlemeye Dön" : "Önizleme"}
        </Button>
      </div>

      {showPreview ? (
        <Card>
          <CardHeader>
            <CardTitle>Soru Önizleme</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="mb-2 font-semibold">Soru:</h4>
                <p>{form.watch("question") || "Soru metni burada görünecek"}</p>
              </div>

              {options.length > 0 && (
                <div>
                  <h4 className="mb-2 font-semibold">Seçenekler:</h4>
                  <div className="space-y-2">
                    {options.map((option, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 rounded border p-2"
                      >
                        <div className="flex h-6 w-6 items-center justify-center rounded-full border">
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span>{option.text || `Seçenek ${index + 1}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-2 font-semibold">Puan:</h4>
                <Badge variant="outline">{form.watch("points")} puan</Badge>
              </div>

              <div>
                <h4 className="mb-2 font-semibold">Zorluk:</h4>
                <Badge variant="outline">
                  {form.watch("difficulty") === "easy" && "Kolay"}
                  {form.watch("difficulty") === "medium" && "Orta"}
                  {form.watch("difficulty") === "hard" && "Zor"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Soru Tipi */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soru Tipi *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Soru tipi seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="multiple-choice">
                          Çoktan Seçmeli
                        </SelectItem>
                        <SelectItem value="multiple-select">
                          Çoklu Seçim
                        </SelectItem>
                        <SelectItem value="true-false">Doğru/Yanlış</SelectItem>
                        <SelectItem value="fill-blank">
                          Boşluk Doldurma
                        </SelectItem>
                        <SelectItem value="essay">Açık Uçlu</SelectItem>
                        <SelectItem value="matching">Eşleştirme</SelectItem>
                        <SelectItem value="calculation">Hesaplama</SelectItem>
                        <SelectItem value="ordering">Sıralama</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Zorluk Seviyesi */}
              <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zorluk Seviyesi *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Zorluk seviyesi" />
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
            </div>

            {/* Soru Metni */}
            <FormField
              control={form.control}
              name="question"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Soru Metni *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Soruyu buraya yazın..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Seçenekler - Sadece belirli soru tipleri için */}
            {(questionType === "multiple-choice" ||
              questionType === "multiple-select" ||
              questionType === "true-false") && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Seçenekler</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addOption}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Seçenek Ekle
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {options.map((option, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 rounded-lg border p-3"
                      >
                        <GripVertical className="h-4 w-4 flex-shrink-0 text-muted-foreground" />

                        <div className="grid flex-1 grid-cols-1 gap-2">
                          <Input
                            placeholder={`Seçenek ${index + 1} metni`}
                            value={option.text}
                            onChange={(e) =>
                              updateOption(index, "text", e.target.value)
                            }
                          />

                          <div className="flex items-center gap-4">
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={
                                  questionType === "multiple-select"
                                    ? correctAnswers.includes(option.value)
                                    : form.watch("correctAnswer") ===
                                      option.value
                                }
                                onCheckedChange={() =>
                                  handleCorrectAnswerChange(option.value)
                                }
                              />
                              <span className="text-sm">Doğru Cevap</span>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeOption(index)}
                              disabled={options.length <= 2}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {options.length < 2 && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      En az 2 seçenek eklemelisiniz
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Doğru Cevap - Diğer soru tipleri için */}
            {(questionType === "fill-blank" ||
              questionType === "calculation") && (
              <FormField
                control={form.control}
                name="correctAnswer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Doğru Cevap *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={
                          questionType === "fill-blank"
                            ? "Doğru cevabı yazın..."
                            : "Sayısal değer girin..."
                        }
                        type={
                          questionType === "calculation" ? "number" : "text"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Essay soruları için açıklama */}
            {questionType === "essay" && (
              <Card>
                <CardHeader>
                  <CardTitle>Essay Değerlendirme</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Essay soruları manuel olarak değerlendirilecektir.
                    Öğrencilerin yazılı cevaplarını göndermeleri için bir alan
                    sağlanacaktır.
                  </p>
                  <FormField
                    control={form.control}
                    name="correctAnswer"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Örnek Cevap (Opsiyonel)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Örnek bir doğru cevap yazın..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Bu cevap öğretmenler için rehber niteliğindedir,
                          öğrencilere gösterilmez.
                        </FormDescription>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Puan */}
              <FormField
                control={form.control}
                name="points"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Puan *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        step="0.5"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* İpucu */}
              <FormField
                control={form.control}
                name="hint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>İpucu</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Öğrenciler için ipucu..."
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Öğrenciler zorlandığında gösterilecek ipucu
                    </FormDescription>
                  </FormItem>
                )}
              />
            </div>

            {/* Açıklama */}
            <FormField
              control={form.control}
              name="explanation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Açıklama</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Doğru cevabın açıklamasını yazın..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Bu açıklama quiz sonunda öğrencilere gösterilebilir
                  </FormDescription>
                </FormItem>
              )}
            />

            {/* Form Butonları */}
            <div className="flex justify-end gap-3 border-t pt-6">
              <Button type="button" variant="outline" onClick={onCancel}>
                İptal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Kaydediliyor..."
                  : question
                    ? "Güncelle"
                    : "Ekle"}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  );
}
