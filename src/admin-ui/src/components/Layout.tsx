import { NavLink, Outlet } from "react-router-dom";
import { useSessionStore } from "../store/useSessionStore";

const pages = [
  "Dashboard",
  "Users",
  "Devices",
  "Policies",
  "Whitelist",
  "Blacklist",
  "Image Filter Settings",
  "Access Requests",
  "Logs",
  "Reports",
  "System Health",
  "Organization Settings",
];

export function Layout() {
  const logout = useSessionStore((s) => s.logout);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-0 h-screen w-72 border-r border-slate-800 bg-slate-900 p-4">
          <h1 className="mb-6 text-xl font-semibold">Filtering Control Plane</h1>
          <nav className="space-y-1">
            {pages.map((page) => {
              const path = `/${page.toLowerCase().replaceAll(" ", "-")}`;
              return (
                <NavLink
                  key={page}
                  to={path}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-2 text-sm ${isActive ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800"}`
                  }
                >
                  {page}
                </NavLink>
              );
            })}
          </nav>
          <button
            className="mt-6 w-full rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
            onClick={logout}
          >
            Logout
          </button>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
