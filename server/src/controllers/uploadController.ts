import path from "path";
import fs from "fs";
import { Request, Response } from "express";

// Response type'larını tanımla
interface FileUploadResponse {
  message: string;
  filePath: string;
  fileName: string;
  fileSize: number;
}

interface FileListResponse {
  fileName: string;
  filePath: string;
  fileSize: number;
}

// Basit file interface'i - sadece ihtiyacımız olan property'leri içeren
interface UploadedFile {
  filename: string;
  originalname: string;
  size: number;
}

export const fileUpload = (
  req: Request,
  res: Response<FileUploadResponse[] | { message: string }>
): void => {
  // req.files'ı any olarak kabul et ve kendi type'ımıza dönüştür
  const files = req.files as UploadedFile[] | undefined;

  if (!files || files.length === 0) {
    res.status(400).json({ message: "No files uploaded" });
    return;
  }

  const uploadedFiles: FileUploadResponse[] = files.map(
    (file: UploadedFile) => ({
      message: "File uploaded successfully",
      filePath: `/uploads/${file.filename}`,
      fileName: file.originalname,
      fileSize: file.size,
    })
  );

  res.status(201).json(uploadedFiles);
};

export const listFiles = (
  req: Request,
  res: Response<FileListResponse[] | { message: string }>
): void => {
  const uploadDir = path.join(__dirname, "../uploads");

  fs.readdir(
    uploadDir,
    (err: NodeJS.ErrnoException | null, files: string[]) => {
      if (err) {
        res.status(500).json({ message: "Error reading files" });
        return;
      }

      const fileList: FileListResponse[] = files.map((filename: string) => {
        const filePath = path.join(uploadDir, filename);
        const stats = fs.statSync(filePath);
        return {
          fileName: filename,
          filePath: `/uploads/${filename}`,
          fileSize: stats.size,
        };
      });

      res.json(fileList);
    }
  );
};
