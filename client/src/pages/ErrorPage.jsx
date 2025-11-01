import { useRouteError, useNavigate } from "react-router-dom";
import { FiAlertTriangle, FiHome, FiLogIn } from "react-icons/fi";

const ErrorPage = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  // Hata türüne göre mesaj ve başlık belirleme
  let title = "Bir Hata Oluştu";
  let message = "Bilinmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
  let status = error?.status || 500;

  // Backend'den gelen mesajı öncelikli olarak kullan
  if (error?.data?.message) {
    message = error.data.message;
    if (error.data.message === "Yetkilendirme hatası") {
      title = "Yetkisiz Erişim";
      status = 401; // Backend mesajına göre statü ayarla
    }
  } else if (error?.status === 404) {
    title = "Sayfa Bulunamadı";
    message = "Aradığınız sayfa mevcut değil veya taşınmış olabilir.";
  } else if (error?.status === 403) {
    title = "Erişim Reddedildi";
    message = "Bu sayfaya erişim yetkiniz bulunmuyor.";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div
        className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg"
        role="alert"
        aria-live="assertive"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <FiAlertTriangle className="h-8 w-8 text-red-600" />
        </div>
        <h1 className="mt-6 text-3xl font-extrabold text-gray-900">{title}</h1>
        <p className="mt-2 text-gray-600">{message}</p>
        {status === 401 && (
          <p className="mt-2 text-sm text-gray-500">
            Oturum açarak devam edebilirsiniz.
          </p>
        )}
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          >
            <FiHome className="mr-2 h-5 w-5" />
            Ana Sayfaya Dön
          </button>
          {status === 401 && (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
            >
              <FiLogIn className="mr-2 h-5 w-5" />
              Giriş Yap
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
