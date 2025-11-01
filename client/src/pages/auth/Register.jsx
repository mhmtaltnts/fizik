import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterMutation } from "@/store/api/authApiSlice";
import { FiUser, FiMail, FiLock, FiArrowRight } from "react-icons/fi";

// Modal Bileşeni
const VerificationModal = ({ isOpen, onClose, onLogin }) => {
  if (!isOpen) return null;

  return (
    <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h3 id="modal-title" className="text-xl font-semibold text-gray-800">
          Kayıt Başarılı
        </h3>
        <p className="mt-2 text-gray-600">
          Kaydınız başarıyla tamamlandı! E-posta adresinize bir doğrulama
          bağlantısı gönderildi. Bu bağlantı <strong>1 gün</strong> geçerlidir.
          Hemen giriş yapabilir ve e-posta doğrulamasını istediğiniz zaman
          tamamlayabilirsiniz.
        </p>
        <div className="mt-6 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          >
            Kapat
          </button>
          <button
            onClick={onLogin}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          >
            Giriş Yap
          </button>
        </div>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    profile: { firstName: "", lastName: "" },
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name === "firstName" || name === "lastName" ? "profile" : name]:
        name === "firstName" || name === "lastName"
          ? { ...prev.profile, [name]: value }
          : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.profile.firstName.trim())
      newErrors.firstName = "Ad alanı zorunludur";
    if (!formData.profile.lastName.trim())
      newErrors.lastName = "Soyad alanı zorunludur";
    if (!formData.email.trim()) newErrors.email = "Email alanı zorunludur";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email))
      newErrors.email = "Geçerli bir email adresi girin";
    if (formData.password.length < 6)
      newErrors.password = "Şifre en az 6 karakter olmalıdır";
    if (formData.password !== confirmPassword)
      newErrors.confirmPassword = "Şifreler eşleşmiyor";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const response = await register(formData).unwrap();
      if (response.success) setShowModal(true);
    } catch (error) {
      const apiErrors = {};
      if (error?.data?.errorCode === "VALIDATION_ERROR") {
        error.data.errors.forEach((err) => {
          const field = err.param.split(".").pop() || err.param;
          apiErrors[field] = err.message;
        });
        setErrors(apiErrors);
      } else if (error?.data?.errorCode === "EMAIL_EXISTS") {
        setErrors({ email: error.data.error });
      } else {
        setErrors({
          general: error.data?.error || "Kayıt işlemi başarısız oldu",
        });
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleLoginRedirect = () => {
    setShowModal(false);
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600">
            <FiUser className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Fizik Dersleri
          </h2>
          <p className="mt-2 text-gray-600">
            Lise fizik müfredatına uygun eğitim platformu
          </p>
        </div>

        <h3 className="mb-6 text-center text-2xl font-semibold text-gray-800">
          Yeni Hesap Oluşturun
        </h3>

        {errors.general && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="firstName"
                className="block text-sm font-medium text-gray-700"
              >
                Ad
              </label>
              <div className="relative mt-1 rounded-md shadow-sm">
                <FiUser className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.profile.firstName}
                  onChange={handleChange}
                  className={`block w-full rounded-md border py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500 ${
                    errors.firstName ? "border-red-300" : "border-gray-300"
                  }`}
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.firstName}
                  </p>
                )}
              </div>
            </div>
            <div>
              <label
                htmlFor="lastName"
                className="block text-sm font-medium text-gray-700"
              >
                Soyad
              </label>
              <div className="relative mt-1 rounded-md shadow-sm">
                <FiUser className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.profile.lastName}
                  onChange={handleChange}
                  className={`block w-full rounded-md border py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500 ${
                    errors.lastName ? "border-red-300" : "border-gray-300"
                  }`}
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                )}
              </div>
            </div>
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Adresi
            </label>
            <div className="relative mt-1 rounded-md shadow-sm">
              <FiMail className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                className={`block w-full rounded-md border py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500 ${
                  errors.email ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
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
              <FiLock className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                className={`block w-full rounded-md border py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500 ${
                  errors.password ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>
          </div>
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700"
            >
              Şifre Tekrar
            </label>
            <div className="relative mt-1 rounded-md shadow-sm">
              <FiLock className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`block w-full rounded-md border py-3 pl-10 text-base focus:border-blue-500 focus:ring-blue-500 ${
                  errors.confirmPassword ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className={`flex w-full justify-center rounded-md border border-transparent px-4 py-3 text-base font-medium text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none ${
              isLoading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            <FiArrowRight className="mr-2 h-5 w-5" />
            {isLoading ? "Kayıt Olunuyor..." : "Kayıt Ol"}
          </button>
        </form>
        <div className="mt-6 text-center">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <span className="relative bg-white px-2 text-sm text-gray-500">
              Zaten hesabınız var mı?
            </span>
          </div>
          <button
            onClick={() => navigate("/login")}
            className="mt-4 flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          >
            Giriş Yap
          </button>
        </div>
      </div>

      <VerificationModal
        isOpen={showModal}
        onClose={handleModalClose}
        onLogin={handleLoginRedirect}
      />
    </div>
  );
};

export default RegisterPage;
