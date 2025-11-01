import { useGetFilesQuery } from "@/store/api/uploadApi";

const FileList = () => {
  const { data: files = [], isLoading } = useGetFilesQuery();

  if (isLoading) return <p className="p-4">Yükleniyor...</p>;

  return (
    <ul className="divide-y divide-gray-200">
      {files.map((file, idx) => (
        <li key={idx} className="flex justify-between p-4">
          <a
            href={`http://localhost:3500${file.filePath}`}
            target="_blank"
            rel="noreferrer"
            className="text-blue-500 hover:underline"
          >
            {file.fileName}
          </a>
          <span className="text-gray-500">
            {(file.fileSize / 1024).toFixed(2)} KB
          </span>
        </li>
      ))}
    </ul>
  );
};

export default FileList;
