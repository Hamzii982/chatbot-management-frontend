import { Link, NavLink } from "react-router-dom";

export default function Sidebar() {
  const linkClass =
    "px-4 py-2 rounded-lg transition hover:bg-gray-800";

  return (
    <div className="w-64 bg-gray-900 text-white p-4 flex flex-col min-h-screen">
      <h1 className="text-xl font-bold mb-8">
        <Link to="/" className="hover:text-gray-400">
          KI Panel
        </Link>
        </h1>

      <nav className="flex flex-col gap-2">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-800" : ""}`
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/statistics"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-800" : ""}`
          }
        >
          Statistiken
        </NavLink>

        <NavLink
          to="/admin/models"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-800" : ""}`
          }
        >
          Modellverwaltung
        </NavLink>

        <NavLink
          to="/admin/chatbots"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-800" : ""}`
          }
        >
          Chatbot-Management
        </NavLink>
        <NavLink
          to="/admin/token-usage"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-800" : ""}`
          }
        >
          Token Verbrauch
        </NavLink>
        <NavLink
          to="/admin/playground"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-gray-800" : ""}`
          }
        >
          Playground
        </NavLink>
      </nav>
    </div>
  );
}