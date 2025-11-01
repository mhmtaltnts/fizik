import FileUpload from "../components/FileUpload";
import FileList from "../components/FileList";

const UploadPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Dosya Yükleme
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Desteklenen formatlar: JPEG, PNG, GIF, PDF, DOC, DOCX (Max 5MB)
          </p>
        </div>

        <div className="space-y-8">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-xl font-semibold text-gray-800">
              Yeni Dosya Yükle
            </h2>
            <FileUpload />
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow">
            <h2 className="sr-only">Yüklenen Dosyalar</h2>
            <FileList />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
