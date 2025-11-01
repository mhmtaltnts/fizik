import multer, { FileFilterCallback, StorageEngine } from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";
import { fileURLToPath } from "url";

// ES6'da __dirname'i manuel oluşturuyoruz
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// File type interfaces
interface MulterFile extends Express.Multer.File {}

interface CustomRequest extends Request {
  file?: MulterFile;
  files?: {
    [fieldname: string]: MulterFile[];
  };
}

// Upload configuration interface
interface UploadConfig {
  storage: StorageEngine;
  fileFilter: (
    req: Request,
    file: MulterFile,
    callback: FileFilterCallback
  ) => void;
  limits: {
    fileSize: number;
  };
}

// Allowed file types
const allowedMimeTypes = {
  image: ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"],
  document: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  text: ["text/plain"],
};

const allowedExtensions = [
  ".jpeg",
  ".jpg",
  ".png",
  ".gif",
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".webp",
];

// Uploads klasörü yoksa oluştur
const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("✅ Uploads directory created:", uploadDir);
}

// Storage configuration
const storage: StorageEngine = multer.diskStorage({
  destination: (
    req: Request,
    file: MulterFile,
    cb: (error: Error | null, destination: string) => void
  ) => {
    cb(null, uploadDir);
  },
  filename: (
    req: Request,
    file: MulterFile,
    cb: (error: Error | null, filename: string) => void
  ) => {
    // Dosya ismini güvenli hale getir
    const originalName = file.originalname
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Aksanları kaldır
      .replace(/[^a-zA-Z0-9.\-]/g, "_") // Özel karakterleri değiştir
      .toLowerCase();

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const filename = `${timestamp}-${randomString}-${originalName}`;

    cb(null, filename);
  },
});

// File filter
const fileFilter = (
  req: Request,
  file: MulterFile,
  cb: FileFilterCallback
): void => {
  const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|webp/i;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Hata: Geçersiz dosya türü. Sadece JPEG, JPG, PNG, GIF, PDF, DOC, DOCX, TXT dosyaları yükleyebilirsiniz."
      )
    );
  }
};

// Enhanced file filter with better error messages
const enhancedFileFilter = (
  req: Request,
  file: MulterFile,
  cb: FileFilterCallback
): void => {
  const fileExtension = path.extname(file.originalname).toLowerCase();

  // Check if extension is allowed
  if (!allowedExtensions.includes(fileExtension)) {
    cb(
      new Error(
        `Hata: ${fileExtension} dosya türü desteklenmiyor. İzin verilen türler: ${allowedExtensions.join(
          ", "
        )}`
      )
    );
    return;
  }

  // Check MIME type
  const isImage = allowedMimeTypes.image.includes(file.mimetype);
  const isDocument = allowedMimeTypes.document.includes(file.mimetype);
  const isText = allowedMimeTypes.text.includes(file.mimetype);

  if (isImage || isDocument || isText) {
    cb(null, true);
  } else {
    cb(new Error(`Hata: Geçersiz MIME türü: ${file.mimetype}`));
  }
};

// Multer configuration
const uploadConfig: UploadConfig = {
  storage,
  fileFilter: enhancedFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
};

// Create multer instance
const upload = multer(uploadConfig);

// Specific upload configurations for different use cases
export const uploadSingle = (fieldName: string) => upload.single(fieldName);

export const uploadMultiple = (fieldName: string, maxCount: number = 5) =>
  upload.array(fieldName, maxCount);

export const uploadFields = (fields: multer.Field[]) => upload.fields(fields);

// Specialized upload configurations
export const imageUpload = multer({
  storage,
  fileFilter: (req: Request, file: MulterFile, cb: FileFilterCallback) => {
    const isImage = allowedMimeTypes.image.includes(file.mimetype);
    if (isImage) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Sadece resim dosyaları (JPEG, JPG, PNG, GIF, WEBP) yükleyebilirsiniz."
        )
      );
    }
  },
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB for images
  },
});

export const documentUpload = multer({
  storage,
  fileFilter: (req: Request, file: MulterFile, cb: FileFilterCallback) => {
    const isDocument =
      allowedMimeTypes.document.includes(file.mimetype) ||
      allowedMimeTypes.text.includes(file.mimetype);
    if (isDocument) {
      cb(null, true);
    } else {
      cb(
        new Error("Sadece PDF, DOC, DOCX ve TXT dosyaları yükleyebilirsiniz.")
      );
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for documents
  },
});

// Utility functions
export const getFileUrl = (filename: string): string => {
  return `/uploads/${filename}`;
};

export const deleteFile = (filename: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const filePath = path.join(uploadDir, filename);
    fs.unlink(filePath, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
};

export const getFileInfo = (filename: string) => {
  const filePath = path.join(uploadDir, filename);
  try {
    const stats = fs.statSync(filePath);
    return {
      exists: true,
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      path: filePath,
      url: getFileUrl(filename),
    };
  } catch (error) {
    return {
      exists: false,
      path: filePath,
    };
  }
};

// Error handling middleware for multer
export const handleUploadError = (
  error: any,
  req: Request,
  res: any,
  next: any
) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        error: "Dosya boyutu çok büyük. Maksimum 5MB dosya yükleyebilirsiniz.",
      });
    }
    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        error: "Çok fazla dosya yüklediniz.",
      });
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        success: false,
        error: "Beklenmeyen dosya alanı.",
      });
    }
  }

  if (error.message) {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }

  next(error);
};

export default upload;
