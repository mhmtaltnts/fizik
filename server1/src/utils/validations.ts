import { Request, Response, NextFunction } from "express";
import {
  body,
  param,
  query,
  validationResult,
  ValidationChain,
} from "express-validator";

// Express request interface with potential user property
interface AuthenticatedRequest extends Request {
  user?: any;
}

// Topic validations
export const topicValidation: ValidationChain[] = [
  body("title").notEmpty().withMessage("Başlık zorunludur").trim(),
  body("description").notEmpty().withMessage("Açıklama zorunludur").trim(),
  body("grade")
    .isInt({ min: 9, max: 12 })
    .withMessage("Sınıf 9-12 arası olmalıdır"),
  body("unit")
    .isInt({ min: 1 })
    .withMessage("Ünite 1 veya daha büyük olmalıdır"),
  body("order")
    .isInt({ min: 1 })
    .withMessage("Sıralama 1 veya daha büyük olmalıdır"),
  body("difficulty")
    .isIn(["easy", "medium", "hard"])
    .withMessage("Geçerli zorluk seviyesi seçin"),
  body("estimatedDuration")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Süre pozitif bir sayı olmalıdır"),
];

export const topicQueryValidation: ValidationChain[] = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("grade").optional().isInt({ min: 9, max: 12 }).toInt(),
  query("unit").optional().isInt({ min: 1 }).toInt(),
  query("difficulty").optional().isIn(["easy", "medium", "hard"]),
  query("isPublished").optional().isBoolean().toBoolean(),
  query("isActive").optional().isBoolean().toBoolean(),
];

export const topicSearchSuggestionsValidation: ValidationChain[] = [
  query("q").notEmpty().withMessage("Arama terimi gerekli").trim(),
];

export const topicCreateValidation: ValidationChain[] = [
  body("title")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Başlık en az 5 karakter olmalıdır"),
  body("description")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Açıklama en az 10 karakter olmalıdır"),
  body("grade")
    .isInt({ min: 9, max: 12 })
    .withMessage("Sınıf 9-12 arasında olmalıdır"),
  body("unit")
    .isInt({ min: 1 })
    .withMessage("Ünite numarası geçerli olmalıdır"),
  body("order")
    .isInt({ min: 1 })
    .withMessage("Sıralama numarası geçerli olmalıdır"),
];

export const topicStatusValidation: ValidationChain[] = [
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive boolean olmalıdır"),
  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished boolean olmalıdır"),
];

export const topicBulkValidation: ValidationChain[] = [
  body("ids").isArray({ min: 1 }).withMessage("En az bir ID gerekli"),
  body("updates").isObject().withMessage("Güncelleme verileri gerekli"),
];

// Generic validation middleware
export const validate = (validations: ValidationChain[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }
    next();
  };
};

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation hatası",
      errors: errors.array(),
    });
    return;
  }
  next();
};

// Learning path validations
export const validateCreateLearningPath: ValidationChain[] = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Başlık zorunludur")
    .isLength({ min: 3, max: 200 })
    .withMessage("Başlık 3-200 karakter arasında olmalıdır"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Açıklama zorunludur")
    .isLength({ min: 10, max: 1000 })
    .withMessage("Açıklama 10-1000 karakter arasında olmalıdır"),

  body("grade")
    .notEmpty()
    .withMessage("Sınıf zorunludur")
    .isInt({ min: 9, max: 12 })
    .withMessage("Sınıf 9-12 arasında olmalıdır"),

  body("difficulty")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Geçersiz zorluk seviyesi"),

  body("steps").optional().isArray().withMessage("Adımlar bir dizi olmalıdır"),

  body("steps.*.type")
    .optional()
    .isIn(["lesson", "quiz", "topic"])
    .withMessage("Geçersiz adım tipi"),

  body("steps.*.resourceId")
    .optional()
    .isMongoId()
    .withMessage("Geçersiz kaynak ID"),

  body("steps.*.order")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Sıra numarası 0 veya daha büyük olmalıdır"),

  body("steps.*.isOptional")
    .optional()
    .isBoolean()
    .withMessage("isOptional boolean olmalıdır"),

  body("steps.*.estimatedDuration")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Tahmini süre pozitif bir sayı olmalıdır"),

  body("thumbnail")
    .optional()
    .isURL()
    .withMessage("Thumbnail geçerli bir URL olmalıdır"),
];

export const validateUpdateLearningPath: ValidationChain[] = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Başlık 3-200 karakter arasında olmalıdır"),

  body("description")
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Açıklama 10-1000 karakter arasında olmalıdır"),

  body("grade")
    .optional()
    .isInt({ min: 9, max: 12 })
    .withMessage("Sınıf 9-12 arasında olmalıdır"),

  body("difficulty")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Geçersiz zorluk seviyesi"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive boolean olmalıdır"),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished boolean olmalıdır"),
];

// ID validation
export const validateMongoId: ValidationChain[] = [
  param("id").isMongoId().withMessage("Geçersiz öğrenme yolu ID"),
];

// Grade parameter validation
export const validateGradeParam: ValidationChain[] = [
  param("grade")
    .isInt({ min: 9, max: 12 })
    .withMessage("Sınıf 9-12 arasında olmalıdır"),
];

// Query parameters validation
export const validateQueryParams: ValidationChain[] = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Sayfa numarası pozitif bir sayı olmalıdır"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit 1-100 arasında olmalıdır"),

  query("grade")
    .optional()
    .isInt({ min: 9, max: 12 })
    .withMessage("Sınıf 9-12 arasında olmalıdır"),

  query("difficulty")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Geçersiz zorluk seviyesi"),

  query("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished boolean olmalıdır"),

  query("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive boolean olmalıdır"),
];

// Progress update validation
export const validateProgressUpdate: ValidationChain[] = [
  body("stepIndex")
    .notEmpty()
    .withMessage("Adım indeksi zorunludur")
    .isInt({ min: 0 })
    .withMessage("Adım indeksi 0 veya daha büyük olmalıdır"),

  body("completed")
    .notEmpty()
    .withMessage("Tamamlanma durumu zorunludur")
    .isBoolean()
    .withMessage("Completed boolean olmalıdır"),
];

// User validations
export const validateUserRegistration: ValidationChain[] = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Geçerli bir email adresi girin"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Şifre en az 6 karakter olmalıdır")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir"
    ),

  body("profile.firstName")
    .notEmpty()
    .trim()
    .withMessage("Ad bilgisi gereklidir"),

  body("profile.lastName")
    .notEmpty()
    .trim()
    .withMessage("Soyad bilgisi gereklidir"),
];

export const validateUserLogin: ValidationChain[] = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Geçerli bir email adresi girin"),

  body("password").notEmpty().withMessage("Şifre gereklidir"),
];

export const validatePasswordUpdate: ValidationChain[] = [
  body("currentPassword").notEmpty().withMessage("Mevcut şifre gereklidir"),

  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("Yeni şifre en az 6 karakter olmalıdır")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Yeni şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir"
    ),
];

// Quiz validations
export const validateQuizCreation: ValidationChain[] = [
  body("title")
    .notEmpty()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Başlık 200 karakterden az olmalı"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Açıklama 1000 karakterden az olmalı"),

  body("settings.questionCount")
    .isInt({ min: 1 })
    .withMessage("Soru sayısı en az 1 olmalı"),

  body("settings.passingScore")
    .isInt({ min: 0, max: 100 })
    .withMessage("Geçme puanı 0-100 arasında olmalı"),

  body("questions").isArray({ min: 1 }).withMessage("En az bir soru gerekli"),
];

// Export all validations as an object for easy importing
export default {
  // Topic validations
  topicValidation,
  topicQueryValidation,
  topicSearchSuggestionsValidation,
  topicCreateValidation,
  topicStatusValidation,
  topicBulkValidation,

  // Learning path validations
  validateCreateLearningPath,
  validateUpdateLearningPath,
  validateMongoId,
  validateGradeParam,
  validateQueryParams,
  validateProgressUpdate,

  // User validations
  validateUserRegistration,
  validateUserLogin,
  validatePasswordUpdate,

  // Quiz validations
  validateQuizCreation,

  // Middlewares
  validate,
  handleValidationErrors,
};
