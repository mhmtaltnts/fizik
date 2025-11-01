// pages/CreateTopicPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useCreateTopicMutation,
  useGetTopicsQuery,
  useLazyGetSearchSuggestionsQuery,
} from "@/store/api/topicApiSlice";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Icons
import {
  Save,
  X,
  Plus,
  Search,
  AlertCircle,
  BookOpen,
  Clock,
  Tag,
  Users,
  Settings,
  ArrowLeft,
} from "lucide-react";

// Form şeması
const topicSchema = z.object({
  title: z.string().min(1, "Başlık zorunludur").max(200, "Başlık çok uzun"),
  slug: z.string().min(1, "Slug zorunludur").max(100, "Slug çok uzun"),
  description: z
    .string()
    .min(1, "Açıklama zorunludur")
    .max(1000, "Açıklama çok uzun"),
  grade: z.number().min(9, "Minimum 9. sınıf").max(12, "Maksimum 12. sınıf"),
  unit: z.number().min(1, "Ünite numarası pozitif olmalıdır"),
  order: z.number().min(1, "Sıralama pozitif olmalıdır"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  estimatedDuration: z.number().min(1, "Süre pozitif olmalıdır").optional(),
  thumbnail: z.string().url("Geçerli URL giriniz").optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  keywords: z.array(z.string()).optional(),
  prerequisites: z.array(z.string()).optional(),
  relatedTopics: z.array(z.string()).optional(),
  isPublished: z.boolean().optional(),
});

const CreateTopicPage1 = () => {
  const navigate = useNavigate();
  const [currentTag, setCurrentTag] = useState("");
  const [currentKeyword, setCurrentKeyword] = useState("");
  const [prerequisiteSearch, setPrerequisiteSearch] = useState("");
  const [relatedTopicSearch, setRelatedTopicSearch] = useState("");
  const [showPrerequisites, setShowPrerequisites] = useState(false);
  const [showRelatedTopics, setShowRelatedTopics] = useState(false);

  // RTK Query hooks
  const [createTopic, { isLoading: isCreating, error: createError }] =
    useCreateTopicMutation();
  const { data: allTopics } = useGetTopicsQuery({
    isPublished: true,
    limit: 100,
  });
  const [triggerPrerequisiteSearch, { data: prerequisiteSuggestions }] =
    useLazyGetSearchSuggestionsQuery();
  const [triggerRelatedTopicSearch, { data: relatedTopicSuggestions }] =
    useLazyGetSearchSuggestionsQuery();

  // Form setup
  console.log(relatedTopicSuggestions);
  console.log(prerequisiteSuggestions);
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
    reset,
  } = useForm({
    resolver: zodResolver(topicSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      grade: 9,
      unit: 1,
      order: 1,
      difficulty: "medium",
      estimatedDuration: 45,
      thumbnail: "",
      tags: [],
      keywords: [],
      prerequisites: [],
      relatedTopics: [],
      isPublished: false,
    },
  });

  const watchedTitle = watch("title");
  const watchedTags = watch("tags") || [];
  const watchedKeywords = watch("keywords") || [];
  const watchedPrerequisites = watch("prerequisites") || [];
  const watchedRelatedTopics = watch("relatedTopics") || [];

  // Başlıktan otomatik slug oluştur
  useEffect(() => {
    if (watchedTitle) {
      const slug = watchedTitle
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      setValue("slug", slug);
    }
  }, [watchedTitle, setValue]);

  // Arama önerilerini tetikle
  useEffect(() => {
    if (prerequisiteSearch.length >= 2) {
      triggerPrerequisiteSearch({ q: prerequisiteSearch });
    }
  }, [prerequisiteSearch, triggerPrerequisiteSearch]);

  useEffect(() => {
    if (relatedTopicSearch.length >= 2) {
      triggerRelatedTopicSearch({ q: relatedTopicSearch });
    }
  }, [relatedTopicSearch, triggerRelatedTopicSearch]);

  // Tag ekleme
  const addTag = () => {
    if (currentTag && !watchedTags.includes(currentTag)) {
      setValue("tags", [...watchedTags, currentTag]);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setValue(
      "tags",
      watchedTags.filter((tag) => tag !== tagToRemove),
    );
  };

  // Keyword ekleme
  const addKeyword = () => {
    if (currentKeyword && !watchedKeywords.includes(currentKeyword)) {
      setValue("keywords", [...watchedKeywords, currentKeyword]);
      setCurrentKeyword("");
    }
  };

  const removeKeyword = (keywordToRemove) => {
    setValue(
      "keywords",
      watchedKeywords.filter((keyword) => keyword !== keywordToRemove),
    );
  };

  // Prerequisite ekleme
  const addPrerequisite = (topicId) => {
    if (!watchedPrerequisites.includes(topicId)) {
      setValue("prerequisites", [...watchedPrerequisites, topicId]);
    }
    setShowPrerequisites(false);
    setPrerequisiteSearch("");
  };

  const removePrerequisite = (topicId) => {
    setValue(
      "prerequisites",
      watchedPrerequisites.filter((id) => id !== topicId),
    );
  };

  // Related topic ekleme
  const addRelatedTopic = (topicId) => {
    if (!watchedRelatedTopics.includes(topicId)) {
      setValue("relatedTopics", [...watchedRelatedTopics, topicId]);
    }
    setShowRelatedTopics(false);
    setRelatedTopicSearch("");
  };

  const removeRelatedTopic = (topicId) => {
    setValue(
      "relatedTopics",
      watchedRelatedTopics.filter((id) => id !== topicId),
    );
  };

  // Form gönderme
  const onSubmit = async (data) => {
    try {
      await createTopic(data).unwrap();
      navigate("/admin/topics", {
        state: { message: "Konu başarıyla oluşturuldu!" },
      });
    } catch (error) {
      console.error("Konu oluşturulamadı:", error);
    }
  };

  // Topic bilgilerini getir
  const getTopicInfo = (topicId) => {
    return allTopics?.topics?.find((topic) => topic._id === topicId);
  };

  return (
    <div className="container mx-auto max-w-4xl py-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/admin/topics")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Geri
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Yeni Konu Oluştur</h1>
          <p className="text-muted-foreground">
            Yeni bir öğretim konusu oluşturun ve içeriği düzenleyin.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Hata mesajı */}
        {createError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {createError?.data?.message ||
                "Konu oluşturulurken bir hata oluştu"}
            </AlertDescription>
          </Alert>
        )}

        {/* Temel Bilgiler */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Temel Bilgiler
            </CardTitle>
            <CardDescription>Konunun temel bilgilerini girin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Başlık *</Label>
                <Input
                  id="title"
                  {...register("title")}
                  placeholder="Örn: Matematiksel Fonksiyonlar"
                />
                {errors.title && (
                  <p className="text-sm text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  {...register("slug")}
                  placeholder="matematiksel-fonksiyonlar"
                />
                {errors.slug && (
                  <p className="text-sm text-destructive">
                    {errors.slug.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Açıklama *</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Konunun açıklamasını girin..."
                rows={4}
              />
              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnail">Thumbnail URL</Label>
              <Input
                id="thumbnail"
                {...register("thumbnail")}
                placeholder="https://example.com/image.jpg"
                type="url"
              />
              {errors.thumbnail && (
                <p className="text-sm text-destructive">
                  {errors.thumbnail.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Hiyerarşi ve Zorluk */}
        <Card>
          <CardHeader>
            <CardTitle>Hiyerarşi ve Zorluk</CardTitle>
            <CardDescription>
              Konunun sınıf, ünite ve zorluk seviyesini belirleyin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Sınıf *</Label>
                <Controller
                  name="grade"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sınıf seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="9">9. Sınıf</SelectItem>
                        <SelectItem value="10">10. Sınıf</SelectItem>
                        <SelectItem value="11">11. Sınıf</SelectItem>
                        <SelectItem value="12">12. Sınıf</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.grade && (
                  <p className="text-sm text-destructive">
                    {errors.grade.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">Ünite *</Label>
                <Input
                  id="unit"
                  {...register("unit", { valueAsNumber: true })}
                  type="number"
                  min="1"
                  placeholder="1"
                />
                {errors.unit && (
                  <p className="text-sm text-destructive">
                    {errors.unit.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="order">Sıralama *</Label>
                <Input
                  id="order"
                  {...register("order", { valueAsNumber: true })}
                  type="number"
                  min="1"
                  placeholder="1"
                />
                {errors.order && (
                  <p className="text-sm text-destructive">
                    {errors.order.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Zorluk Seviyesi *</Label>
                <Controller
                  name="difficulty"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue="medium"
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
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="estimatedDuration"
                  className="flex items-center gap-2"
                >
                  <Clock className="h-4 w-4" />
                  Tahmini Süre (dakika)
                </Label>
                <Input
                  id="estimatedDuration"
                  {...register("estimatedDuration", { valueAsNumber: true })}
                  type="number"
                  min="1"
                  placeholder="45"
                />
                {errors.estimatedDuration && (
                  <p className="text-sm text-destructive">
                    {errors.estimatedDuration.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Etiketler ve Anahtar Kelimeler */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              Etiketler ve Anahtar Kelimeler
            </CardTitle>
            <CardDescription>
              Arama ve kategorileme için etiket ve anahtar kelimeler ekleyin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Etiketler */}
            <div className="space-y-3">
              <Label>Etiketler</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Etiket ekle..."
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={addTag}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {watchedTags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {tag}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            {/* Anahtar Kelimeler */}
            <div className="space-y-3">
              <Label>Anahtar Kelimeler</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Anahtar kelime ekle..."
                  value={currentKeyword}
                  onChange={(e) => setCurrentKeyword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addKeyword();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={addKeyword}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {watchedKeywords.map((keyword, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    {keyword}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeKeyword(keyword)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* İlişkiler */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Konu İlişkileri
            </CardTitle>
            <CardDescription>
              Bu konunun ön koşullarını ve ilgili konularını belirleyin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Ön Koşullar */}
            <div className="space-y-3">
              <Label>Ön Koşul Konular</Label>
              <Popover
                open={showPrerequisites}
                onOpenChange={setShowPrerequisites}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={showPrerequisites}
                    className="w-full justify-between"
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Ön koşul konu ara...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Konu ara..."
                      value={prerequisiteSearch}
                      onValueChange={setPrerequisiteSearch}
                    />
                    <CommandEmpty>Konu bulunamadı.</CommandEmpty>
                    <CommandGroup>
                      {prerequisiteSuggestions?.map((topic) => (
                        <CommandItem
                          key={topic._id}
                          onSelect={() => addPrerequisite(topic._id)}
                        >
                          {topic.title}
                          <Badge variant="outline" className="ml-2">
                            {topic.grade}. Sınıf - Ünite {topic.unit}
                          </Badge>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <div className="space-y-2">
                {watchedPrerequisites.map((prereqId) => {
                  const topic = getTopicInfo(prereqId);
                  return topic ? (
                    <div
                      key={prereqId}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <div>
                        <p className="font-medium">{topic.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {topic.grade}. Sınıf - Ünite {topic.unit}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removePrerequisite(prereqId)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            <Separator />

            {/* İlgili Konular */}
            <div className="space-y-3">
              <Label>İlgili Konular</Label>
              <Popover
                open={showRelatedTopics}
                onOpenChange={setShowRelatedTopics}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={showRelatedTopics}
                    className="w-full justify-between"
                  >
                    <Search className="mr-2 h-4 w-4" />
                    İlgili konu ara...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Konu ara..."
                      value={relatedTopicSearch}
                      onValueChange={setRelatedTopicSearch}
                    />
                    <CommandEmpty>Konu bulunamadı.</CommandEmpty>
                    <CommandGroup>
                      {relatedTopicSuggestions?.map((topic) => (
                        <CommandItem
                          key={topic._id}
                          onSelect={() => addRelatedTopic(topic._id)}
                        >
                          {topic.title}
                          <Badge variant="outline" className="ml-2">
                            {topic.grade}. Sınıf - Ünite {topic.unit}
                          </Badge>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <div className="space-y-2">
                {watchedRelatedTopics.map((relatedId) => {
                  const topic = getTopicInfo(relatedId);
                  return topic ? (
                    <div
                      key={relatedId}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <div>
                        <p className="font-medium">{topic.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {topic.grade}. Sınıf - Ünite {topic.unit}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRelatedTopic(relatedId) }
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ayarlar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Yayın Ayarları
            </CardTitle>
            <CardDescription>Konunun yayın durumunu belirleyin</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Controller
                name="isPublished"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="isPublished"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <Label htmlFor="isPublished">Konuyu hemen yayınla</Label>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Eğer bu seçenek aktifse, konu oluşturulduktan hemen sonra
              öğrenciler tarafından görülebilir olacaktır.
            </p>
          </CardContent>
        </Card>

        {/* Form Butonları */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/topics")}
            disabled={isCreating}
          >
            İptal
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => reset()}
            disabled={isCreating}
          >
            Sıfırla
          </Button>
          <Button
            type="submit"
            disabled={!isValid || isCreating}
            className="min-w-[120px]"
          >
            {isCreating ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Oluşturuluyor...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Konuyu Oluştur
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateTopicPage1;
