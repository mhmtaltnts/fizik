import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4">
      <h1 className="mb-4 text-6xl font-bold text-red-500">404</h1>
      <p className="mb-6 text-xl text-gray-700">
        Üzgünüz, aradığınız sayfa bulunamadı.
      </p>
      <Link
        to="/"
        className="rounded bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700"
      >
        Anasayfaya Dön
      </Link>
    </div>
  );
};

export default NotFoundPage;
