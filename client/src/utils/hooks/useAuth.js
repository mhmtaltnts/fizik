import { useSelector } from "react-redux";
import { selectCurrentToken } from "@/store/slices/authSlice";
import { jwtDecode } from "jwt-decode";
import { useState, useEffect } from "react";

const useAuth = () => {
  const token = useSelector(selectCurrentToken);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    setLoading(true);

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const decoded = jwtDecode(token);
      setUser(decoded.UserInfo || null);
    } catch (error) {
      console.error("Geçersiz token:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { user, loading };
};

export default useAuth;
