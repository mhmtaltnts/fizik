import { z } from "zod";

export const topicSchema = z.object({
  title: z.string().min(3, "Başlık en az 3 karakter olmalıdır").max(100),
  slug: z
    .string()
    .min(3, "URL yolu en az 3 karakter olmalıdır")
    .max(100)
    .regex(
      /^[a-z0-9-]+$/,
      "URL yolu sadece küçük harf, sayı ve tire içerebilir",
    ),
  description: z
    .string()
    .min(10, "Açıklama en az 10 karakter olmalıdır")
    .max(200),
  content: z.string().min(50, "İçerik en az 50 karakter olmalıdır"),
  isPublished: z.boolean().default(false),
});
