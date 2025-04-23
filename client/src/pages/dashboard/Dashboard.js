// pages/dashboard/Dashboard.tsx
import { useParams } from "react-router-dom";
import Sidebar from "./Sidebar";

const Dashboard = () => {
  const { id } = useParams();
  return (
    <div className="min-h-screen bg-[#121212] text-[#E0E0E0] font-Inter">
      <Sidebar />
      <main className="p-6 sm:p-8 ml-0 md:ml-64">
        <h2 className="text-4xl font-bold">Project {id}</h2>
      </main>
    </div>
  );
};
export default Dashboard;