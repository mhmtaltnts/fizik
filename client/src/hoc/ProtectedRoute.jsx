// src/routes/ProtectedRoute.jsx
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

/**
 * ProtectedRoute - Kullanıcının yetkilerine göre erişim kontrolü yapar
 * @param {Object} props - Komponent props'ları
 * @param {string[]} props.allowedRoles - İzin verilen roller dizisi
 * @param {string} props.fallbackPath - Yetki yoksa yönlendirilecek path
 * @param {React.ReactNode} props.children - Korunacak komponent(ler)
 * @param {boolean} props.requireAuth - Sadece giriş yapmış kullanıcıları kontrol et (rol kontrolü yapma)
 */
export const ProtectedRoute = ({
  children,
  allowedRoles = [],
  fallbackPath = "/login",
  requireAuth = true,
}) => {
  const location = useLocation();

  // Redux store'dan auth state'ini al
  const { user, isLoading, isAuthenticated } = useSelector(
    (state) => state.auth,
  );

  // Loading durumunda spinner göster
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Authentication kontrolü
  if (requireAuth && !isAuthenticated) {
    // Mevcut konumu state olarak kaydet ki login sonrası buraya dönebilsin
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // Rol kontrolü (eğer allowedRoles belirtildiyse)
  if (allowedRoles.length > 0 && user) {
    const hasPermission = allowedRoles.includes(user.role);

    if (!hasPermission) {
      // Yetkisiz erişim - kullanıcının default route'una yönlendir
      const defaultRoute = getDefaultRouteByRole(user.role);
      return <Navigate to={defaultRoute} replace />;
    }
  }

  // Her şey yolunda, children'ı render et
  return children;
};

/**
 * Role'e göre varsayılan route'u döndürür
 * @param {string} role - Kullanıcı rolü
 * @returns {string} Default route path
 */
function getDefaultRouteByRole(role) {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "teacher":
      return "/teacher/dashboard";
    case "moderator":
      return "/admin/content-moderation";
    case "student":
      return "/student/dashboard";
    default:
      return "/login";
  }
}

// PropTypes tanımlaması
ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
  fallbackPath: PropTypes.string,
  requireAuth: PropTypes.bool,
};

// Higher-Order Component olarak da kullanılabilir
export const withProtection = (Component, options = {}) => {
  return function ProtectedComponent(props) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
};

// Özel hook - component içinde yetki kontrolü yapmak için
export const usePermissions = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const hasRole = (role) => {
    return isAuthenticated && user?.role === role;
  };

  const hasAnyRole = (roles = []) => {
    return isAuthenticated && roles.includes(user?.role);
  };

  const can = (permission) => {
    if (!isAuthenticated || !user) return false;

    // Burada permission sistemini genişletebilirsiniz
    // Örnek: user.permissions?.includes(permission)

    // Şimdilik basit rol kontrolü yapıyoruz
    const rolePermissions = {
      admin: ["read", "write", "delete", "manage_users", "manage_system"],
      teacher: ["read", "write", "manage_students", "manage_lessons"],
      moderator: ["read", "write", "moderate_content"],
      student: ["read"],
    };

    return rolePermissions[user.role]?.includes(permission) || false;
  };

  return {
    user,
    isAuthenticated,
    hasRole,
    hasAnyRole,
    can,
    isAdmin: hasRole("admin"),
    isTeacher: hasRole("teacher"),
    isModerator: hasRole("moderator"),
    isStudent: hasRole("student"),
  };
};

export default ProtectedRoute;
