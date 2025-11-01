import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/slices/authSlice";
import { useLoginMutation } from "@/store/api/authApiSlice";
import usePersist from "@/utils/hooks/usePersist";
import useTitle from "@/utils/hooks/useTitle";
import { PulseLoader } from "react-spinners";
import { FiLogIn, FiMail, FiLock, FiBookOpen } from "react-icons/fi";

const Login = () => {
  useTitle("Fizik Dersleri - Giriş Yap");

  const userRef = useRef();
  const errRef = useRef();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [persist, setPersist] = usePersist();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  useEffect(() => {
    userRef.current.focus();
  }, []);

  useEffect(() => {
    setErrMsg("");
  }, [email, password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { accessToken } = await login({ email, password }).unwrap();
      console.log(accessToken);
      dispatch(setCredentials({ accessToken }));
      setEmail("");
      setPassword("");
      navigate("/dashboard");
    } catch (err) {
      if (!err.status) {
        setErrMsg("Sunucuya bağlanılamadı");
      } else if (err.status === 400) {
        setErrMsg("Geçersiz email veya şifre");
      } else if (err.status === 401) {
        setErrMsg("Yetkiniz bulunmamaktadır");
      } else {
        setErrMsg(err.data?.message || "Giriş sırasında hata oluştu");
      }
      errRef.current.focus();
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <PulseLoader color="#3B82F6" size={15} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        {/* Logo ve Başlık */}
        <div className="mb-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600">
            <FiBookOpen className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Fizik Dersleri
          </h2>
          <p className="mt-2 text-gray-600">
            Lise fizik müfredatına uygun eğitim platformu
          </p>
        </div>

        {/* Ana Kart */}
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
          <h3 className="mb-6 text-center text-2xl font-semibold text-gray-800">
            Hesabınıza Giriş Yapın
          </h3>

          {/* Hata Mesajı */}
          {errMsg && (
            <div
              ref={errRef}
              className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600"
              aria-live="assertive"
            >
              {errMsg}
            </div>
          )}

          {/* Giriş Formu */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email Adresi
              </label>
              <div className="relative mt-1 rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <FiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  id="email"
                  ref={userRef}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  className="block w-full rounded-md border-gray-300 py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="ornek@okul.edu.tr"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Şifre
              </label>
              <div className="relative mt-1 rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <FiLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="block w-full rounded-md border-gray-300 py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={persist}
                  onChange={() => setPersist(!persist)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-gray-700"
                >
                  Beni hatırla
                </label>
              </div>

              <div className="text-sm">
                <a
                  href="/forgot-password"
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Şifremi unuttum?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
              >
                <FiLogIn className="mr-2 h-5 w-5" />
                {isLoading ? "Giriş Yapılıyor..." : "Giriş Yap"}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">
                  Henüz hesabınız yok mu?
                </span>
              </div>
            </div>

            <div className="mt-6">
              <a
                href="/register"
                className="flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
              >
                Ücretsiz Kayıt Ol
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
