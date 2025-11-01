// src/pages/CreateLessonPage.jsx
import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

// ShadCN UI Components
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
import { Badge } from "@/components/ui/badge";
import MDEditor from "@uiw/react-md-editor";
import rehypeSanitize from "rehype-sanitize";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Icons
import {
  Plus,
  Minus,
  Save,
  Eye,
  Upload,
  X,
  BookOpen,
  Target,
  Brain,
  Image,
  Video,
  Zap,
  Calculator,
} from "lucide-react";

// RTK Query
import { useCreateLessonMutation } from "@/features/lessons/lessonApiSlice";
import { useGetTopicsQuery } from "@/store/api/topicApiSlice";

import { graphviz } from "d3-graphviz";
import { useRef, useEffect } from "react";
import GraphvizPreview from "./components/GraphvizPreview";

// Validation Schema
const lessonSchema = z.object({
  title: z
    .string()
    .min(1, "Başlık gereklidir")
    .max(100, "Başlık en fazla 100 karakter olabilir"),
  slug: z
    .string()
    .min(1, "Slug gereklidir")
    .max(50, "Slug en fazla 50 karakter olabilir"),
  description: z
    .string()
    .min(1, "Açıklama gereklidir")
    .max(500, "Açıklama en fazla 500 karakter olabilir"),
  topic: z.string().min(1, "Konu seçimi gereklidir"),
  order: z.number().min(1, "Sıra numarası en az 1 olmalıdır"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  estimatedDuration: z.number().min(1, "Tahmini süre en az 1 dakika olmalıdır"),
  xpReward: z.number().min(0, "XP ödülü negatif olamaz"),

  // Content
  content: z.object({
    theory: z.object({
      introduction: z.string().optional(),
      mainContent: z.string().min(1, "Ana içerik gereklidir"),
      summary: z.string().optional(),
      keyPoints: z.array(z.string()).optional(),
    }),
    media: z
      .object({
        images: z
          .array(
            z.object({
              url: z.string().optional(),
              caption: z.string().optional(),
              alt: z.string().optional(),
            }),
          )
          .optional(),
        videos: z
          .array(
            z.object({
              url: z.string().optional(),
              title: z.string().optional(),
              duration: z.number().optional(),
              thumbnail: z.string().optional(),
            }),
          )
          .optional(),
        animations: z
          .array(
            z.object({
              url: z.string().optional(),
              title: z.string().optional(),
              description: z.string().optional(),
            }),
          )
          .optional(),
        simulations: z
          .array(
            z.object({
              url: z.string().optional(),
              title: z.string().optional(),
              description: z.string().optional(),
              interactionLevel: z.enum(["low", "medium", "high"]).optional(),
            }),
          )
          .optional(),
      })
      .optional(),
    formulas: z
      .array(
        z.object({
          name: z.string().optional(),
          formula: z.string().optional(),
          description: z.string().optional(),
          variables: z
            .array(
              z.object({
                symbol: z.string().optional(),
                name: z.string().optional(),
                unit: z.string().optional(),
              }),
            )
            .optional(),
        }),
      )
      .optional(),
    examples: z
      .array(
        z.object({
          title: z.string().optional(),
          problem: z.string().optional(),
          solution: z.string().optional(),
          difficulty: z.enum(["easy", "medium", "hard"]).optional(),
          steps: z.array(z.string()).optional(),
        }),
      )
      .optional(),
    diagrams: z
      .array(
        z.object({
          title: z.string().optional(),
          description: z.string().optional(),
          dotCode: z.string().min(1, "DOT kodu gereklidir"),
          renderOptions: z.object({
            engine: z.string().default("dot"),
            format: z.string().default("svg"),
          }),
        }),
      )
      .optional(),
  }),

  learningObjectives: z.array(z.string()).optional(),
  assessmentCriteria: z.array(z.string()).optional(),
  isPublished: z.boolean().default(false),
});

const CreateLessonPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("basic");

  // RTK Query hooks
  const [createLesson, { isLoading: isCreating }] = useCreateLessonMutation();
  const { data: topicsData, isLoading: isLoadingTopics } = useGetTopicsQuery();

  // Form setup
  const form = useForm({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      topic: "",
      order: 1,
      difficulty: "medium",
      estimatedDuration: 30,
      xpReward: 10,
      content: {
        theory: {
          introduction: "",
          mainContent: "",
          summary: "",
          keyPoints: [""],
        },
        media: {
          images: [],
          videos: [],
          animations: [],
          simulations: [],
        },
        formulas: [],
        examples: [],
      },
      learningObjectives: [""],
      assessmentCriteria: [""],
      isPublished: false,
    },
  });

  // Field Arrays
  const {
    fields: keyPointsFields,
    append: appendKeyPoint,
    remove: removeKeyPoint,
  } = useFieldArray({
    control: form.control,
    name: "content.theory.keyPoints",
  });

  const {
    fields: objectivesFields,
    append: appendObjective,
    remove: removeObjective,
  } = useFieldArray({
    control: form.control,
    name: "learningObjectives",
  });

  const {
    fields: criteriaFields,
    append: appendCriteria,
    remove: removeCriteria,
  } = useFieldArray({
    control: form.control,
    name: "assessmentCriteria",
  });

  const {
    fields: formulasFields,
    append: appendFormula,
    remove: removeFormula,
  } = useFieldArray({
    control: form.control,
    name: "content.formulas",
  });

  const {
    fields: examplesFields,
    append: appendExample,
    remove: removeExample,
  } = useFieldArray({
    control: form.control,
    name: "content.examples",
  });

  const {
    fields: imagesFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({
    control: form.control,
    name: "content.media.images",
  });

  const {
    fields: videosFields,
    append: appendVideo,
    remove: removeVideo,
  } = useFieldArray({
    control: form.control,
    name: "content.media.videos",
  });

  const {
    fields: diagramFields,
    append: appendDiagram,
    remove: removeDiagram,
  } = useFieldArray({
    control: form.control,
    name: "content.diagrams",
  });

  // Slug generator
  const generateSlug = useCallback((title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim()
      .substring(0, 50);
  }, []);

  // Handle title change and auto-generate slug
  const handleTitleChange = (value) => {
    form.setValue("title", value);
    if (
      !form.getValues("slug") ||
      form.getValues("slug") === generateSlug(form.getValues("title"))
    ) {
      form.setValue("slug", generateSlug(value));
    }
  };

  // Submit handler
  const onSubmit = async (data) => {
    try {
      // Clean up empty arrays and objects
      const cleanedData = {
        ...data,
        content: {
          ...data.content,
          theory: {
            ...data.content.theory,
            keyPoints: data.content.theory.keyPoints?.filter(
              (point) => point.trim() !== "",
            ),
          },
          formulas: data.content.formulas?.filter(
            (formula) => formula.name || formula.formula,
          ),
          examples: data.content.examples?.filter(
            (example) => example.title || example.problem,
          ),
        },
        learningObjectives: data.learningObjectives?.filter(
          (obj) => obj.trim() !== "",
        ),
        assessmentCriteria: data.assessmentCriteria?.filter(
          (criteria) => criteria.trim() !== "",
        ),
      };

      const result = await createLesson(cleanedData).unwrap();

      toast.success("Ders başarıyla oluşturuldu!");
      navigate("/lessons");
    } catch (error) {
      console.error("Error creating lesson:", error);
      toast.error(
        error?.data?.message || "Ders oluşturulurken bir hata oluştu",
      );
    }
  };

  const onSaveDraft = () => {
    form.setValue("isPublished", false);
    form.handleSubmit(onSubmit)();
  };

  const onPublish = () => {
    form.setValue("isPublished", true);
    form.handleSubmit(onSubmit)();
  };

  if (isLoadingTopics) {
    return (
      <div className="flex h-64 items-center justify-center">Yükleniyor...</div>
    );
  }

  return (
    <div className="container mx-auto space-y-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Yeni Ders Oluştur</h1>
          <p className="text-muted-foreground">
            Öğrencileriniz için kapsamlı bir ders içeriği hazırlayın
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/lessons")}>
            İptal
          </Button>
          <Button variant="outline" onClick={onSaveDraft} disabled={isCreating}>
            <Save className="mr-2 h-4 w-4" />
            Taslak Kaydet
          </Button>
          <Button onClick={onPublish} disabled={isCreating}>
            <Eye className="mr-2 h-4 w-4" />
            Yayınla
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="basic" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Temel Bilgiler
              </TabsTrigger>
              <TabsTrigger value="content" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                İçerik
              </TabsTrigger>
              <TabsTrigger value="media" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Medya
              </TabsTrigger>
              <TabsTrigger value="formulas" className="flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Formüller
              </TabsTrigger>
              <TabsTrigger
                value="objectives"
                className="flex items-center gap-2"
              >
                <Target className="h-4 w-4" />
                Hedefler
              </TabsTrigger>
              <TabsTrigger value="diagrams" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Diyagramlar
              </TabsTrigger>
            </TabsList>

            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Temel Bilgiler</CardTitle>
                  <CardDescription>
                    Dersinizin temel bilgilerini girin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ders Başlığı</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Örn: Newton'un Hareket Yasaları"
                              {...field}
                              onChange={(e) =>
                                handleTitleChange(e.target.value)
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="slug"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Slug (URL)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="newton-hareket-yasalari"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            URL'de kullanılacak benzersiz tanımlayıcı
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Açıklama</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Bu derste Newton'un üç hareket yasasını detaylı şekilde öğreneceksiniz..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="topic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Konu</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Konu seçin" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {topicsData?.data?.topics.map((topic) => (
                                <SelectItem key={topic._id} value={topic._id}>
                                  {topic.title}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="difficulty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Zorluk Seviyesi</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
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
                      name="order"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sıra Numarası</FormLabel>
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

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="estimatedDuration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tahmini Süre (dakika)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="30"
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
                      name="xpReward"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>XP Ödülü</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="10"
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
            </TabsContent>

            {/* Content Tab */}
            <TabsContent value="content" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ders İçeriği</CardTitle>
                  <CardDescription>
                    Teorik içerik ve anahtar noktaları ekleyin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="content.theory.introduction"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Giriş</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Dersin giriş bölümü..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Dersin başlangıcında öğrencilere verilecek giriş metni
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content.theory.mainContent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ana İçerik (Markdown)</FormLabel>
                        <div className="mt-2" data-color-mode="light">
                          <MDEditor
                            value={field.value}
                            onChange={(value) => field.onChange(value)}
                            previewOptions={{
                              remarkPlugins: [remarkMath], // Math desteği
                              rehypePlugins: [
                                rehypeSanitize,
                                [rehypeKatex, { output: "mathml" }], // $...$ desteği
                              ],
                            }}
                            height={500}
                            visibleDragbar={false}
                          />
                        </div>
                        <FormDescription>
                          Markdown formatında içerik yazabilirsiniz. LaTeX
                          formülleri için
                          <code>\(E = mc^2\)</code> (satır içi) veya{" "}
                          <code>\[ \int_0^\infty x^2 dx \]</code> (blok)
                          kullanabilirsiniz.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content.theory.summary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Özet</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Dersin özeti..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Ders sonunda verilecek özet
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <FormLabel>Anahtar Noktalar</FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => appendKeyPoint("")}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Nokta Ekle
                      </Button>
                    </div>
                    {keyPointsFields.map((field, index) => (
                      <div key={field.id} className="flex gap-2">
                        <FormField
                          control={form.control}
                          name={`content.theory.keyPoints.${index}`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Input
                                  placeholder="Anahtar nokta..."
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {keyPointsFields.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeKeyPoint(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Examples Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Örnek Problemler</CardTitle>
                  <CardDescription>
                    Ders için örnek problemler ekleyin
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        appendExample({
                          title: "",
                          problem: "",
                          solution: "",
                          difficulty: "medium",
                          steps: [""],
                        })
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Örnek Problem Ekle
                    </Button>

                    {examplesFields.map((field, index) => (
                      <Card key={field.id} className="border-dashed">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">
                              Örnek Problem {index + 1}
                            </CardTitle>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeExample(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <FormField
                              control={form.control}
                              name={`content.examples.${index}.title`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Başlık</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Problem başlığı..."
                                      {...field}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`content.examples.${index}.difficulty`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Zorluk</FormLabel>
                                  <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="easy">
                                        Kolay
                                      </SelectItem>
                                      <SelectItem value="medium">
                                        Orta
                                      </SelectItem>
                                      <SelectItem value="hard">Zor</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                          </div>
                          <FormField
                            control={form.control}
                            name={`content.examples.${index}.problem`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Problem</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder="Problem açıklaması..."
                                    {...field}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`content.examples.${index}.solution`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Çözüm</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder="Problem çözümü..."
                                    {...field}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Media Tab */}
            <TabsContent value="media" className="space-y-6">
              <Accordion type="single" collapsible className="w-full">
                {/* Images */}
                <AccordionItem value="images">
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <Image className="h-4 w-4" />
                      Görseller ({imagesFields.length})
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        appendImage({ url: "", caption: "", alt: "" })
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Görsel Ekle
                    </Button>
                    {imagesFields.map((field, index) => (
                      <Card key={field.id} className="border-dashed">
                        <CardContent className="space-y-4 pt-6">
                          <div className="mb-4 flex items-center justify-between">
                            <h4 className="font-medium">Görsel {index + 1}</h4>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeImage(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          <FormField
                            control={form.control}
                            name={`content.media.images.${index}.url`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>URL</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="https://example.com/image.jpg"
                                    {...field}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <FormField
                              control={form.control}
                              name={`content.media.images.${index}.caption`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Açıklama</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Görsel açıklaması..."
                                      {...field}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`content.media.images.${index}.alt`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Alt Metni</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Alternatif metin..."
                                      {...field}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </AccordionContent>
                </AccordionItem>

                {/* Videos */}
                <AccordionItem value="videos">
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4" />
                      Videolar ({videosFields.length})
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        appendVideo({
                          url: "",
                          title: "",
                          duration: 0,
                          thumbnail: "",
                        })
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Video Ekle
                    </Button>
                    {videosFields.map((field, index) => (
                      <Card key={field.id} className="border-dashed">
                        <CardContent className="space-y-4 pt-6">
                          <div className="mb-4 flex items-center justify-between">
                            <h4 className="font-medium">Video {index + 1}</h4>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeVideo(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <FormField
                              control={form.control}
                              name={`content.media.videos.${index}.url`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Video URL</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="https://youtube.com/watch?v=..."
                                      {...field}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`content.media.videos.${index}.title`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Başlık</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Video başlığı..."
                                      {...field}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <FormField
                              control={form.control}
                              name={`content.media.videos.${index}.duration`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Süre (saniye)</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      placeholder="300"
                                      {...field}
                                      onChange={(e) =>
                                        field.onChange(
                                          parseInt(e.target.value) || 0,
                                        )
                                      }
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`content.media.videos.${index}.thumbnail`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Thumbnail URL</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="https://example.com/thumb.jpg"
                                      {...field}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>

            {/* Formulas Tab */}
            <TabsContent value="formulas" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Formüller ve Denklemler</CardTitle>
                  <CardDescription>
                    Ders için matematiksel formüller ekleyin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      appendFormula({
                        name: "",
                        formula: "",
                        description: "",
                        variables: [{ symbol: "", name: "", unit: "" }],
                      })
                    }
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Formül Ekle
                  </Button>

                  {formulasFields.map((field, index) => (
                    <Card key={field.id} className="border-dashed">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">
                            Formül {index + 1}
                          </CardTitle>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFormula(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <FormField
                            control={form.control}
                            name={`content.formulas.${index}.name`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Formül Adı</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Newton'un İkinci Yasası"
                                    {...field}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`content.formulas.${index}.formula`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Formül (LaTeX)</FormLabel>
                                <FormControl>
                                  <Input placeholder="F = ma" {...field} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name={`content.formulas.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Açıklama</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Formülün açıklaması..."
                                  {...field}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Objectives Tab */}
            <TabsContent value="objectives" className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Learning Objectives */}
                <Card>
                  <CardHeader>
                    <CardTitle>Öğrenme Hedefleri</CardTitle>
                    <CardDescription>
                      Bu dersten sonra öğrencilerin elde edeceği kazanımlar
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => appendObjective("")}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Hedef Ekle
                    </Button>
                    {objectivesFields.map((field, index) => (
                      <div key={field.id} className="flex gap-2">
                        <FormField
                          control={form.control}
                          name={`learningObjectives.${index}`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Textarea
                                  placeholder="Öğrenci bu ders sonunda..."
                                  className="min-h-[80px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {objectivesFields.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeObjective(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Assessment Criteria */}
                <Card>
                  <CardHeader>
                    <CardTitle>Değerlendirme Kriterleri</CardTitle>
                    <CardDescription>
                      Öğrencilerin değerlendirileceği kriterler
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => appendCriteria("")}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Kriter Ekle
                    </Button>
                    {criteriaFields.map((field, index) => (
                      <div key={field.id} className="flex gap-2">
                        <FormField
                          control={form.control}
                          name={`assessmentCriteria.${index}`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Textarea
                                  placeholder="Değerlendirme kriteri..."
                                  className="min-h-[80px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {criteriaFields.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeCriteria(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Publishing Options */}
              <Card>
                <CardHeader>
                  <CardTitle>Yayınlama Seçenekleri</CardTitle>
                  <CardDescription>
                    Dersinizin yayın durumunu belirleyin
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="isPublished"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">
                            Dersi Yayınla
                          </FormLabel>
                          <FormDescription>
                            Yayınlanan dersler öğrenciler tarafından
                            görüntülenebilir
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
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="diagrams" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Grafik Diyagramlar</CardTitle>
                  <CardDescription>
                    Graphviz DOT syntax ile diyagramlar oluşturun
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      appendDiagram({
                        title: "",
                        description: "",
                        dotCode: "digraph G { A -> B }",
                        renderOptions: { engine: "dot", format: "svg" },
                      })
                    }
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Diyagram Ekle
                  </Button>

                  {diagramFields.map((field, index) => (
                    <Card key={field.id} className="border-dashed">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">
                            Diyagram {index + 1}
                          </CardTitle>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeDiagram(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <FormField
                          control={form.control}
                          name={`content.diagrams.${index}.title`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Başlık</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Diyagram başlığı..."
                                  {...field}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`content.diagrams.${index}.dotCode`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>DOT Kodu</FormLabel>
                              <FormControl>
                                <Textarea
                                  className="min-h-[200px] font-mono text-sm"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription>
                                <a
                                  href="https://graphviz.org/doc/info/lang.html"
                                  target="_blank"
                                  className="text-blue-500 hover:underline"
                                >
                                  Graphviz DOT syntax rehberi
                                </a>
                              </FormDescription>
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <FormField
                            control={form.control}
                            name={`content.diagrams.${index}.renderOptions.engine`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Render Motoru</FormLabel>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="dot">
                                      dot (hierarchical)
                                    </SelectItem>
                                    <SelectItem value="neato">
                                      neato (spring model)
                                    </SelectItem>
                                    <SelectItem value="fdp">
                                      fdp (force-directed)
                                    </SelectItem>
                                    <SelectItem value="circo">
                                      circo (circular)
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`content.diagrams.${index}.renderOptions.format`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Çıktı Formatı</FormLabel>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="svg">SVG</SelectItem>
                                    <SelectItem value="png">PNG</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="rounded-lg border p-4">
                          <h4 className="mb-2 text-sm font-medium">Önizleme</h4>
                          <div className="min-h-[200px] rounded bg-gray-50 p-4">
                            <GraphvizPreview
                              dot={form.watch(
                                `content.diagrams.${index}.dotCode`,
                              )}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons - Fixed at bottom */}
          <Card className="sticky bottom-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {form.watch("isPublished") ? "Yayınlanacak" : "Taslak"}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {form.watch("estimatedDuration")} dakika •{" "}
                    {form.watch("xpReward")} XP
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/lessons")}
                    disabled={isCreating}
                  >
                    İptal
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onSaveDraft}
                    disabled={isCreating}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {isCreating ? "Kaydediliyor..." : "Taslak Kaydet"}
                  </Button>
                  <Button
                    type="button"
                    onClick={onPublish}
                    disabled={isCreating}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    {isCreating ? "Yayınlanıyor..." : "Yayınla"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
};

export default CreateLessonPage;
