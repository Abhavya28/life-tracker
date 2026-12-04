
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Settings,
  Sparkles,
  LogOut,
  Pencil,
} from "lucide-react";

const navItems = [
  {
    name: "Dashboard",
    href: "/user/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Habits",
    href: "/user/habits",
    icon: CheckSquare,
  },
  {
    name: "Calendar",
    href: "/user/calendar",
    icon: CalendarDays,
  },
  {
    name: "To-Do Planner",
    href: "/user/todo",
    icon: Pencil,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-[#EBE3D9] bg-[#FFFEFC] p-6 md:flex">

      {/* Logo */}
      <Link
        href="/user/dashboard"
        className="mb-12 flex items-center gap-3"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#806B55] text-white">
          <Sparkles size={21} />
        </div>

        <span className="font-serif text-xl font-bold text-[#514336]">
          LifeSync
        </span>
      </Link>

      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#B0A294]">
        Menu
      </p>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          const active =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${active
                  ? "bg-[#EDE2D3] text-[#806B55] shadow-sm"
                  : "text-[#968879] hover:bg-[#F7F4EE] hover:text-[#514336]"
                }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Navigation */}
      <div className="border-t border-[#EBE3D9] pt-5">
        <Link
          href="/user/settings"
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${pathname.startsWith("/user/settings")
              ? "bg-[#EDE2D3] text-[#806B55]"
              : "text-[#968879] hover:bg-[#F7F4EE]"
            }`}
        >
          <Settings size={19} />
          Settings
        </Link>

        <Link
          href="/login"
          className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#968879] transition hover:bg-[#F8EAE5] hover:text-[#A66B55]"
        >
          <LogOut size={19} />
          Logout
        </Link>
      </div>
    </aside>
  );
}
