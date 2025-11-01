import LoadingSpinner from "@/components/ui/LoadingSpinner";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import AdminLayout from "@/pages/admin/AdminLayout";
import LoginPage from "@/pages/auth/LoginPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
//import AdminDashboardPage from "@/pages/admin/DashboardPage";
//import UserManagementPage from "@/pages/admin/UserManagementPage";
//import ContentModerationPage from "@/pages/admin/ContentModerationPage";
//import { ProtectedRoute } from "@/hoc/ProtectedRoute";
//import TeacherLayout from "@/layouts/TeacherLayout";
//import TeacherDashboardPage from "@/pages/teacher/DashboardPage";
import useAuth from "@/utils/hooks/useAuth";
import SystemSettingsPage from "@/pages/admin/SystemSettingsPage";
import RequireAuth from "@/hoc/RequireAuth";
import PersistLogin from "@/hoc/PersistLogin";

import { lazy } from "react";
import RegisterPage from "@/pages/auth/Register";
import TeacherDashboardPage from "@/pages/teacher/DashboardPage";
import TeacherLayout from "@/pages/teacher/TeacherLayout";
import TopicDetailPage from "@/features/topics/TopicDetailPage";
import CreateTopicPage from "@/features/topics/CreateTopicPage";
import EditTopicPage from "@/features/topics/EditTopicPage";
import TopicsListPage from "@/features/topics/TopicsListPage";
import CreateLessonPage from "@/features/lessons/CreateLessonPage";
import CreateTopicPage1 from "@/features/topics/CreateTopicPage1";
import LessonsPage from "@/features/lessons/LessonsPage";
import QuizListPage from "@/features/quizes/QuizListPage";
import QuizList from "@/features/quizes/QuizList";
import CreateQuizPage from "@/features/quizes/CreateQuizPage";
import QuizCreate from "@/features/quizes/QuizCreate2";

const AdminDashboardPage = lazy(() => import("@/pages/admin/DashboardPage"));
const UserManagementPage = lazy(
  () => import("@/features/users/UserManagementPage"),
);

export default function AppRouter() {
  const { user, isLoading } = useAuth();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={getDefaultRoute(user.role)} replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to={getDefaultRoute(user.role)} replace />
            ) : (
              <RegisterPage />
            )
          }
        />
        <Route
          path="/forgot-password"
          element={
            user ? (
              <Navigate to={getDefaultRoute(user.role)} replace />
            ) : (
              <ForgotPasswordPage />
            )
          }
        />

        {/* Admin Routes */}
        <Route element={<PersistLogin />}>
          <Route element={<RequireAuth allowedRoles={["admin"]} />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route>
                <Route index element={<AdminDashboardPage />} />
                <Route path="topics" element={<TopicsListPage />} />
                <Route path="topics/new" element={<CreateTopicPage1 />} />
                <Route path="lessons" element={<LessonsPage />} />
                <Route path="lessons/new" element={<CreateLessonPage />} />
                <Route path="quizzes" element={<QuizList />} />
                <Route path="quizzes/create" element={<QuizCreate />} />
                <Route path="users" element={<UserManagementPage />} />
                <Route path="settings" element={<SystemSettingsPage />} />
              </Route>
            </Route>
          </Route>
        </Route>

        {/* Teacher Routes */}

        <Route element={<PersistLogin />}>
          <Route element={<RequireAuth allowedRoles={["admin", "teacher"]} />}>
            <Route path="teacher" element={<TeacherLayout />}>
              <Route>
                <Route index element={<TeacherDashboardPage />} />
                <Route path="topics" element={<TopicsListPage />} />
                <Route path="topics/new" element={<CreateTopicPage />} />
                <Route path="topics/:id/edit" element={<EditTopicPage />} />
                <Route path="lessons" element={<LessonsPage />} />

                <Route path="lessons/new" element={<CreateLessonPage />} />
                <Route path="quizzes" element={<QuizListPage />} />
              </Route>
            </Route>
          </Route>
        </Route>

        {/* Root Route - Redirect based on role */}
        <Route
          path="/"
          element={
            user ? (
              <Navigate to={getDefaultRoute(user.role)} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 404 Route */}
        <Route
          path="*"
          element={
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
              <div className="text-center">
                <h1 className="mb-4 text-6xl font-bold text-slate-900">404</h1>
                <p className="mb-8 text-xl text-slate-600">Sayfa bulunamadı</p>
                <button
                  onClick={() => window.history.back()}
                  className="rounded-lg bg-blue-600 px-6 py-2 text-white transition-colors hover:bg-blue-700"
                >
                  Geri Dön
                </button>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

function getDefaultRoute(role) {
  switch (role) {
    case "admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "moderator":
      return "/content-moderation";
    default:
      return "/login";
  }
}
