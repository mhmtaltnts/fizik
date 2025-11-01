import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartBar,
  faTruck,
  faUsers,
  faUserPlus,
  faScroll,
} from "@fortawesome/free-solid-svg-icons";
import useAuth from "../utils/hooks/useAuth";
import useTitle from "../utils/hooks/useTitle";
import Title from "../components/title";

const Welcome = () => {
  const { fullName, isTeacher, isAdmin, status } = useAuth();

  useTitle(`Hoşgeldiniz: ${fullName}`);

  return (
    <div className="flex w-full max-w-lg flex-col items-center justify-center p-6">
      <div className="w-full p-6">
        <Title>Hoşgeldiniz, {fullName}!</Title>

        <div className="space-y-3">
          {(isTeacher || isAdmin || status === "student") && (
            <Link
              to="/dash/notes/new"
              className="flex w-full items-center justify-start gap-2 rounded-lg py-2 text-xl font-semibold transition"
            >
              <FontAwesomeIcon icon={faTruck} className="text-2xl text-mavi" />
              Yeni Araç Girişi
            </Link>
          )}

          <Link
            to="/dash/notes"
            className="flex w-full items-center justify-start gap-2 rounded-lg py-2 text-xl font-semibold transition"
          >
            <FontAwesomeIcon icon={faChartBar} className="text-2xl text-mavi" />
            Parkta Mevcut Araçlar
          </Link>

          {(isTeacher || isAdmin) && (
            <>
              <Link
                to="/dash/users/new"
                className="flex w-full items-center justify-start gap-2 rounded-lg py-2 text-xl font-semibold transition"
              >
                <FontAwesomeIcon
                  icon={faUserPlus}
                  className="text-2xl text-mavi"
                />
                Yeni Kullanıcı Ekle
              </Link>
              <Link
                to="/dash/users"
                className="flex w-full items-center justify-start gap-2 rounded-lg py-2 text-xl font-semibold transition"
              >
                <FontAwesomeIcon
                  icon={faUsers}
                  className="text-2xl text-mavi"
                />
                Kullanıcılar ve Ayarlar
              </Link>
            </>
          )}

          {(isTeacher || isAdmin || status === "Çalışan") && (
            <Link
              to="/dashboard/upload"
              className="flex w-full items-center justify-start gap-2 rounded-lg py-2 text-xl font-semibold transition"
            >
              <FontAwesomeIcon icon={faScroll} className="text-2xl text-mavi" />
              Dosya Yükle
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Welcome;
