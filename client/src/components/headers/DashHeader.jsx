import { useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBook,
  faChalkboardTeacher,
  faUserGraduate,
  faUserPlus,
  faRightFromBracket,
  faChartLine,
  faSun,
  faMoon,
  faHome,
  faFileAlt,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useSendLogoutMutation } from "../../store/api/authApiSlice";
import useAuth from "../../utils/hooks/useAuth";
import PulseLoader from "react-spinners/PulseLoader";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../../store/slices/uiSlice";
import Button from "../button";

const LESSONS_REGEX = /^\/dash\/lessons(\/)?$/;
const STUDENTS_REGEX = /^\/dash\/students(\/)?$/;
const REPORTS_REGEX = /^\/dash\/reports(\/)?$/;
const DASH_REGEX = /^\/dash(\/)?$/;

const DashHeader = () => {
  const { isTeacher, isAdmin, status } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const dark = useSelector((state) => state.ui.theme === "dark");
  const { pathname } = useLocation();
  const [sendLogout, { isLoading, isSuccess, isError, error }] =
    useSendLogoutMutation();

  useEffect(() => {
    if (isSuccess) navigate("/");
  }, [isSuccess, navigate]);

  const onNewLessonClicked = () => navigate("/dash/lessons/new");
  const onNewStudentClicked = () => navigate("/dash/students/new");
  const onLessonsClicked = () => navigate("/dash/lessons");
  const onStudentsClicked = () => navigate("/dash/students");
  const onReportsClicked = () => navigate("/dash/reports");
  const onThemeClicked = () => {
    dispatch(toggleTheme());
  };

  return (
    <header className="h-2x-header flex w-full items-center justify-between bg-blue-600 px-6 py-4 text-white">
      <div className="mx-auto flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-between">
        {/* Error Message */}
        {isError && <p className="text-red-300">{error?.data?.message}</p>}

        {/* Logo */}
        <Link
          to="/"
          className="text-center text-3xl font-semibold transition hover:text-blue-200 md:text-4xl"
        >
          Fizik Dersleri
        </Link>

        {/* Theme Button */}
        <Button
          variant="icon"
          className="hidden md:block"
          title="Tema Değiştir"
          onClick={onThemeClicked}
        >
          <FontAwesomeIcon icon={dark ? faSun : faMoon} className="h-6 w-6" />
        </Button>

        {/* Navigation Buttons */}
        <nav className="flex items-center gap-2 md:gap-4">
          <Button
            variant="icon"
            className="md:hidden"
            title="Tema Değiştir"
            onClick={onThemeClicked}
          >
            <FontAwesomeIcon icon={dark ? faSun : faMoon} className="h-6 w-6" />
          </Button>

          {/* Reports */}
          {!REPORTS_REGEX.test(pathname) && pathname.includes("/dash") && (
            <Button variant="icon" title="Raporlar" onClick={onReportsClicked}>
              <FontAwesomeIcon icon={faChartLine} className="text-xl" />
            </Button>
          )}

          {/* New Lesson */}
          {isTeacher && LESSONS_REGEX.test(pathname) && (
            <Button
              variant="icon"
              title="Yeni Ders Ekle"
              onClick={onNewLessonClicked}
            >
              <FontAwesomeIcon icon={faBook} className="text-xl" />
            </Button>
          )}

          {/* New Student */}
          {isAdmin && STUDENTS_REGEX.test(pathname) && (
            <Button
              variant="icon"
              title="Yeni Öğrenci Ekle"
              onClick={onNewStudentClicked}
            >
              <FontAwesomeIcon icon={faUserPlus} className="text-xl" />
            </Button>
          )}

          {/* Lessons */}
          {!LESSONS_REGEX.test(pathname) && pathname.includes("/dash") && (
            <Button variant="icon" title="Dersler" onClick={onLessonsClicked}>
              <FontAwesomeIcon icon={faChalkboardTeacher} className="text-xl" />
            </Button>
          )}

          {/* Students */}
          {(isTeacher || isAdmin) &&
            !STUDENTS_REGEX.test(pathname) &&
            pathname.includes("/dash") && (
              <Button
                variant="icon"
                title="Öğrenciler"
                onClick={onStudentsClicked}
              >
                <FontAwesomeIcon icon={faUserGraduate} className="text-xl" />
              </Button>
            )}

          {/* Home */}
          {!DASH_REGEX.test(pathname) && (
            <Button
              variant="icon"
              title="Ana Sayfa"
              onClick={() => navigate("/dash")}
            >
              <FontAwesomeIcon icon={faHome} className="text-xl" />
            </Button>
          )}

          {/* Logout */}
          <Button variant="icon" title="Çıkış Yap" onClick={sendLogout}>
            <FontAwesomeIcon icon={faRightFromBracket} className="text-xl" />
          </Button>
        </nav>
      </div>

      {/* Loading Indicator */}
      {isLoading && (
        <div className="mt-2 flex justify-center">
          <PulseLoader color={"#FFF"} />
        </div>
      )}
    </header>
  );
};

export default DashHeader;
