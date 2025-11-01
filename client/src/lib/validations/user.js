import { z } from "zod";

// Ortak şifre gereksinimleri
const passwordRequirements = {
  minLength: 6,
  maxLength: 50,
};

// Şifre validasyonu için tekrar kullanılabilir şema
const passwordSchema = z
  .string()
  .min(
    passwordRequirements.minLength,
    `Şifre en az ${passwordRequirements.minLength} karakter olmalı`,
  )
  .max(
    passwordRequirements.maxLength,
    `Şifre en fazla ${passwordRequirements.maxLength} karakter olabilir`,
  )
  .regex(/(?=.*[A-Z])/, "Şifrede en az bir büyük harf olmalı")
  .regex(/(?=.*\d)/, "Şifrede en az bir rakam olmalı");

// Base user schema (creation + update için temel)
export const userSchema = z.object({
  email: z
    .string()
    .email("Geçerli bir email adresi girin")
    .max(100, "Email en fazla 100 karakter olabilir")
    .transform((val) => val.toLowerCase().trim()),

  // Update sırasında optional, create sırasında zorunlu olacak
  password: passwordSchema.optional(),

  profile: z.object({
    firstName: z
      .string()
      .min(2, "Ad en az 2 karakter olmalı")
      .max(50, "Ad en fazla 50 karakter olabilir")
      .transform((val) => val.trim()),

    lastName: z
      .string()
      .min(2, "Soyad en az 2 karakter olmalı")
      .max(50, "Soyad en fazla 50 karakter olabilir")
      .transform((val) => val.trim()),

    dateOfBirth: z
      .date()
      .max(new Date(new Date().setFullYear(new Date().getFullYear() - 10)), {
        message: "En az 10 yaşında olmalı",
      })
      .optional(),

    school: z
      .string()
      .max(100, "Okul adı en fazla 100 karakter olabilir")
      .optional(),

    grade: z
      .number()
      .min(9, "En az 9. sınıf olabilir")
      .max(12, "En fazla 12. sınıf olabilir")
      .optional(),

    city: z
      .string()
      .max(50, "Şehir adı en fazla 50 karakter olabilir")
      .optional(),

    bio: z
      .string()
      .max(300, "Biyografi en fazla 300 karakter olabilir")
      .optional(),

    avatar: z.string().url("Geçerli bir URL girin").optional(),
  }),

  role: z.enum(["student", "teacher", "admin", "moderator"]).default("student"),

  isVerified: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

// Kullanıcı oluşturma (şifre zorunlu)
export const userCreateSchema = userSchema.extend({
  password: passwordSchema,
});

// Kullanıcı güncelleme (email değişmez, şifre optional)
export const userUpdateSchema = userSchema
  .extend({
    password: passwordSchema.optional(),
  })
  .omit({ email: true });

// Admin kullanıcı güncelleme (email ve şifre yok, role değiştirilebilir)
export const adminUserUpdateSchema = userSchema
  .omit({ password: true, email: true })
  .extend({
    role: z.enum(["student", "teacher", "admin", "moderator"]),
  });

// Profil güncelleme (kısıtlı alanlar + şifre değiştirme opsiyonu)
export const profileUpdateSchema = userSchema
  .pick({
    profile: true,
  })
  .extend({
    currentPassword: z.string().optional(),
    newPassword: passwordSchema.optional(),
  });

// Hepsini default export da et
export default {
  userSchema,
  userCreateSchema,
  userUpdateSchema,
  adminUserUpdateSchema,
  profileUpdateSchema,
};
