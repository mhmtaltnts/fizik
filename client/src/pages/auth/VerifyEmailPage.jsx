import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { SuccessModal } from "@/components/success-modal.jsx";
import { useVerifyEmailMutation } from "@/store/api/authApiSlice";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifyEmail, { isLoading, isError, error }] = useVerifyEmailMutation();
  const [status, setStatus] = useState("idle"); // idle/loading/success/error

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setStatus("error");
      return;
    }

    const verify = async () => {
      try {
        setStatus("loading");
        await verifyEmail(token).unwrap();
        setStatus("success");
      } catch (err) {
        setStatus("error");
        console.error("Doğrulama hatası:", err);
      }
    };

    verify();
  }, [searchParams, verifyEmail]);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (status === "error" || isError) {
    const errorMessage =
      error?.data?.message ||
      error?.message ||
      "Doğrulama işlemi başarısız oldu";

    return (
      <div className="flex h-screen items-center justify-center">
        <div className="max-w-md p-6 text-center">
          <h2 className="mb-4 text-2xl font-bold text-red-600">Hata!</h2>
          <p className="mb-4">{errorMessage}</p>
          <button
            onClick={() => navigate("/login")}
            className="rounded bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
          >
            Giriş Sayfasına Dön
          </button>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <SuccessModal
        isOpen={true}
        onClose={() => navigate("/login")}
        title="Email Doğrulandı"
        message="Hesabınız başarıyla doğrulandı. Giriş yapabilirsiniz."
      />
    );
  }

  return null;
}
