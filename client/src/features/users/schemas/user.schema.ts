// src/lib/validations/user.js - BASİT VERSİYON
import { z } from "zod";

export const userSchema = z.object({
  firstName: z.string().min(1, "Ad zorunludur"),
  lastName: z.string().min(1, "Soyad zorunludur"),
  role: z.string().min(1, "Rol zorunludur"),
  grade: z.union([z.number(), z.string()]).optional(),
  isActive: z.boolean().default(true),
});
