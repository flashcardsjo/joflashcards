import { useAuth } from "@/lib/auth-context";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, LogOut, Users, BookOpen, Hash, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const [location] = useLocation();

  const links = [
    { href: "/admin/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { href: "/admin/cards", label: "إدارة البطاقات", icon: BookOpen },
    { href: "/admin/students", label: "الطلاب", icon: Users },
    { href: "/admin/serials", label: "الأرقام التسلسلية", icon: Hash },
    { href: "/admin/competition", label: "المنافسات اليومية", icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex w-full" dir="rtl">
      <aside className="w-64 bg-white border-l border-gray-200 fixed top-0 bottom-0 right-0 z-40 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200 bg-gray-900 text-white">
          <span className="font-serif font-bold text-xl tracking-wide">إيدوغروف - الإدارة</span>
        </div>
        
        <nav className="flex-1 space-y-1 p-4">
          {links.map((link) => {
            const isActive = location === link.href || location.startsWith(`${link.href}/`);
            return (
              <Link key={link.href} href={link.href}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                  isActive 
                    ? "bg-gray-100 text-gray-900 font-semibold" 
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}>
                  <link.icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-gray-200">
          <Button variant="ghost" className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700" onClick={logout}>
            <LogOut className="w-5 h-5 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      <main className="flex-1 pr-64 min-h-screen relative overflow-auto p-8">
        {children}
      </main>
    </div>
  );
}
