import { Outlet } from "react-router-dom";
import PublicHeader from "../components/headers/PublicHeader";
import PublicFooter from "../components/footers/PublicFooter";

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 dark:bg-gray-800 dark:text-white">
      <PublicHeader />
      <div className="flex min-h-[calc(100dvh-theme(--spacing-header)-theme(--spacing-footer))] items-start justify-center">
        <Outlet />
      </div>
      <PublicFooter />
    </div>
  );
};
export default Layout;
