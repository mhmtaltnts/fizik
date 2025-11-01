import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useGetTopicsQuery } from "@/store/api/topicApiSlice";
import { MultiSelect } from "@/components/ui/multi-select";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState } from "react";
import { useDebounce } from "@/utils/hooks/useDebounce";

// Form şeması
const formSchema = z.object({
  title: z.string().min(2, {
    message: "Başlık en az 2 karakter olmalıdır",
  }),
  description: z.string().min(10, {
    message: "Açıklama en az 10 karakter olmalıdır",
  }),
  grade: z.coerce.number().min(9).max(12, "Geçerli bir sınıf seçin"),
  unit: z.coerce.number().min(1, "Ünite numarası zorunludur"),
  order: z.coerce.number().min(1, "Sıralama zorunludur"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  estimatedDuration: z.coerce.number().min(1).optional(),
  prerequisites: z
    .array(z.string())
    .max(10, "En fazla 10 ön koşul ekleyebilirsiniz")
    .optional(),
  relatedTopics: z
    .array(z.string())
    .max(10, "En fazla 10 ilgili konu ekleyebilirsiniz")
    .optional(),
  tags: z
    .array(z.string().max(20, "Etiket çok uzun"))
    .max(15, "En fazla 15 etiket ekleyebilirsiniz")
    .optional(),
  keywords: z
    .array(z.string().max(30, "Anahtar kelime çok uzun"))
    .max(20, "En fazla 20 anahtar kelime ekleyebilirsiniz")
    .optional(),
  isPublished: z.boolean().default(false),
});

const TopicForm = ({ form, onSubmit, isLoading, mode = "create" }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const { data: topicsData, isFetching: isFetchingTopics } = useGetTopicsQuery({
    limit: 100,
    search: debouncedSearchTerm,
  });
  const topics = topicsData?.topics || [];

  const handleAddTag = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const value = e.target.value.trim();
      if (value) {
        const currentTags = form.getValues("tags") || [];
        if (!currentTags.includes(value)) {
          form.setValue("tags", [...currentTags, value], {
            shouldValidate: true,
          });
        }
        e.target.value = "";
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    const currentTags = form.getValues("tags") || [];
    form.setValue(
      "tags",
      currentTags.filter((tag) => tag !== tagToRemove),
      { shouldValidate: true },
    );
  };

  // Aynı fonksiyon keywords için de kullanılabilir
  const handleAddKeyword = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const value = e.target.value.trim();
      if (value) {
        const currentKeywords = form.getValues("keywords") || [];
        if (!currentKeywords.includes(value)) {
          form.setValue("keywords", [...currentKeywords, value], {
            shouldValidate: true,
          });
        }
        e.target.value = "";
      }
    }
  };

  const topicOptions = useMemo(
    () =>
      topics.map((topic) => ({
        value: topic._id,
        label: `${topic.title} (${topic.grade}. Sınıf - Ünite ${topic.unit})`,
      })),
    [topics],
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Başlık Alanı */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Başlık*</FormLabel>
                <FormControl>
                  <Input placeholder="Konu başlığını girin" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Sınıf Seçimi */}
          <FormField
            control={form.control}
            name="grade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sınıf*</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  value={field.value.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sınıf seçin" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="9">9. Sınıf</SelectItem>
                    <SelectItem value="10">10. Sınıf</SelectItem>
                    <SelectItem value="11">11. Sınıf</SelectItem>
                    <SelectItem value="12">12. Sınıf</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Ünite Numarası */}
          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ünite Numarası*</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Ünite numarasını girin"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Sıralama */}
          <FormField
            control={form.control}
            name="order"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sıralama*</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Sıralama numarasını girin"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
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
                <FormLabel>Zorluk Seviyesi*</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Zorluk seviyesi seçin" />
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

          {/* Tahmini Süre */}
          <FormField
            control={form.control}
            name="estimatedDuration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tahmini Süre (dakika)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Tahmini süreyi girin"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Açıklama */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Açıklama*</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Konu açıklamasını girin"
                    className="min-h-[120px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Etiketler</FormLabel>
                <FormControl>
                  <div>
                    <Input
                      placeholder="Etiket ekleyin (Enter veya ',' ile ekleyin)"
                      onKeyDown={handleAddTag}
                      disabled={isLoading}
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {field.value?.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="flex items-center gap-1"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="hover:text-red-500"
                          >
                            <XIcon className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Anahtar Kelimeler - Geliştirilmiş Versiyon */}
          <FormField
            control={form.control}
            name="keywords"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Anahtar Kelimeler</FormLabel>
                <FormControl>
                  <div>
                    <Input
                      placeholder="Anahtar kelime ekleyin (Enter veya ',' ile ekleyin)"
                      onKeyDown={handleAddKeyword}
                      disabled={isLoading}
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {field.value?.map((keyword) => (
                        <Badge
                          key={keyword}
                          variant="outline"
                          className="flex items-center gap-1"
                        >
                          {keyword}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(keyword)}
                            className="hover:text-red-500"
                          >
                            <XIcon className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Ön Koşullar - Geliştirilmiş Versiyon */}
          <FormField
            control={form.control}
            name="prerequisites"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Ön Koşullar</FormLabel>
                <FormControl>
                  <MultiSelect
                    options={topicOptions}
                    selected={field.value || []}
                    onChange={field.onChange}
                    placeholder="Ön koşul konuları arayın ve seçin"
                    isLoading={isFetchingTopics}
                    onSearchChange={setSearchTerm}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* İlgili Konular - Geliştirilmiş Versiyon */}
          <FormField
            control={form.control}
            name="relatedTopics"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>İlgili Konular</FormLabel>
                <FormControl>
                  <MultiSelect
                    options={topicOptions}
                    selected={field.value || []}
                    onChange={field.onChange}
                    placeholder="İlgili konuları arayın ve seçin"
                    isLoading={isFetchingTopics}
                    onSearchChange={setSearchTerm}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Yayınla Switch */}
          <FormField
            control={form.control}
            name="isPublished"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 md:col-span-2">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Yayınla</FormLabel>
                  <FormDescription>
                    Konuyu yayınlamak için bu seçeneği aktif edin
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

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isLoading}
          >
            Temizle
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default TopicForm;
