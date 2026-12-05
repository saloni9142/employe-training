import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  FileText,
  User,
  GraduationCap,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const EmployeeSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/employee/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Trainings",
      path: "/employee/trainings",
      icon: BookOpen,
    },
    {
      name: "Daily Progress",
      path: "/employee/progress",
      icon: ClipboardCheck,
    },
    {
      name: "My Reports",
      path: "/employee/reports",
      icon: FileText,
    },
    {
      name: "My Profile",
      path: "/employee/profile",
      icon: User,
    },
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg">
            <GraduationCap size={24} />
          </div>
          <div>
            <h2 className="font-bold text-lg">Trainify</h2>
            <p className="text-xs text-gray-400">Employee Panel</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-800">
        {user && (
          <div className="px-3 mb-3">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-slate-800 transition"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default EmployeeSidebar;
