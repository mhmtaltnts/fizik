import { Outlet } from "react-router-dom";
import DashHeader from "../components/headers/DashHeader";

const DashLayout = () => {
  return (
    <div className="min-h-screen bg-paper text-gray-800 dark:bg-gray-800 dark:text-white">
      <DashHeader />
      <div className="flex min-h-[calc(100dvh-theme(--spacing-header)-theme(--spacing-footer))] items-start justify-center">
        <Outlet />
      </div>
    </div>
  );
};
export default DashLayout;
