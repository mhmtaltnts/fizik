import { useEffect, useState, useRef, useCallback } from "react";
import { useUploadFileMutation } from "@/store/api/uploadApi";
import useAuth from "@/utils/hooks/useAuth";

const FileUpload = () => {
  const [files, setFiles] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [uploadFile, { isLoading, isError, isSuccess, reset }] =
    useUploadFileMutation();
  const fileInputRef = useRef(null);
  const { isAdmin } = useAuth();

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.length || !isAdmin) return;

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });

      await uploadFile(formData).unwrap();
      setFiles([]);
      fileInputRef.current.value = "";
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  const removeFile = useCallback((index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Başarı durumunu 3 saniye sonra temizle
  useEffect(() => {
    if (isSuccess) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
        reset();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, reset]);

  return (
    <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Dosya Seçin (Çoklu Seçim)
          </label>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept="image/*,.pdf,.doc,.docx"
            multiple
            className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {files.length > 0 && (
          <div className="divide-y divide-gray-200 rounded-md border">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3"
              >
                <div className="flex-1 truncate">
                  <span className="text-sm font-medium text-gray-700">
                    {file.name}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {(file.size / 1024).toFixed(2)} KB
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={!files.length || isLoading}
          className={`flex w-full justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm ${
            isLoading ? "bg-blue-300" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isLoading
            ? `Yükleniyor (${files.length} dosya)...`
            : `${files.length} Dosya Yükle`}
        </button>
      </form>

      {isError && (
        <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          Yükleme başarısız. Lütfen tekrar deneyin.
        </div>
      )}

      {showSuccess && (
        <div className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-700">
          Dosyalar başarıyla yüklendi!
        </div>
      )}
    </div>
  );
};

export default FileUpload;
