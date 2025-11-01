import { Outlet, Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useRefreshMutation } from "../store/api/authApiSlice";
import usePersist from "../utils/hooks/usePersist";
import { useSelector } from "react-redux";
import { selectCurrentToken } from "../store/slices/authSlice";
import PulseLoader from "react-spinners/PulseLoader";

const PersistLogin = () => {
  const [persist] = usePersist();
  const token = useSelector(selectCurrentToken);
  const effectRan = useRef(false);

  const [refresh, { isLoading, isSuccess, isError, error }] =
    useRefreshMutation();

  useEffect(() => {
    // Strict Mode için koruma
    if (effectRan.current || !persist) return;
    effectRan.current = true;

    const verifyRefreshToken = async () => {
      try {
        await refresh();
      } catch (err) {
        console.error("Refresh failed:", err);
      }
    };

    if (!token && persist) {
      verifyRefreshToken();
    }
  }, [persist, token, refresh]);

  // Daha basit içerik belirleme
  if (!persist) {
    return <Outlet />;
  }

  if (isLoading) {
    return <PulseLoader color={"#FFF"} />;
  }

  if (isError) {
    return (
      <p className="errmsg">
        {error?.data?.message || "Session expired"} -
        <Link to="/login">Please login again</Link>.
      </p>
    );
  }

  // Token varsa veya refresh başarılıysa
  if (token || isSuccess) {
    return <Outlet />;
  }

  // Fallback (aslında yukarıdaki koşullar tüm durumları kapsıyor)
  return <Outlet />;
};

export default PersistLogin;
