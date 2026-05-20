import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { LogOut, Home, User, BookOpen, Store, Trophy, Menu, Settings, Info, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/my-cards", label: "بطاقاتي", icon: BookOpen },
    { href: "/store", label: "جميع البطاقات", icon: Store },
    { href: "/progress", label: "تقدمي", icon: Trophy },
    { href: "/competitions", label: "المنافسات", icon: Trophy },
    { href: "/profile", label: "حسابي", icon: User },
    { href: "/settings", label: "الإعدادات", icon: Settings },
    { href: "/how-to-use", label: "كيفية الاستخدام", icon: HelpCircle },
    { href: "/about", label: "من نحن", icon: Info },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center gap-2 px-2 pt-4 pb-6 border-b border-sidebar-border">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-md">
          {user?.name?.charAt(0) || "U"}
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sidebar-foreground">{user?.name}</span>
          <span className="text-xs text-sidebar-foreground/70 flex items-center gap-1">
            <span className="text-accent">⭐</span> {user?.totalPoints || 0} نقطة
          </span>
        </div>
      </div>
      
      <nav className="flex-1 space-y-1 mt-2">
        {links.map((link) => {
          const isActive = location === link.href || location.startsWith(`${link.href}/`);
          return (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
              <div className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                isActive 
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium" 
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}>
                <link.icon className="w-5 h-5" />
                <span>{link.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-sidebar-border">
        <Button variant="ghost" className="w-full justify-start text-sidebar-foreground/80 hover:bg-destructive/20 hover:text-destructive" onClick={logout}>
          <LogOut className="w-5 h-5 ml-2" />
          تسجيل الخروج
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex w-full" dir="rtl">
      {/* Mobile Navbar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <span className="font-serif font-bold text-xl text-sidebar-foreground tracking-wide">إيدوغروف</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-sidebar-accent rounded-full px-3 py-1 flex items-center gap-1 text-sm font-medium text-sidebar-foreground">
            <span className="text-accent">⭐</span> {user?.totalPoints || 0}
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-sidebar-foreground">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-sidebar border-sidebar-border p-0 w-64" dir="rtl">
              <NavContent />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 bg-sidebar border-l border-sidebar-border fixed top-0 bottom-0 right-0 z-40">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
          <span className="font-serif font-bold text-2xl text-sidebar-foreground tracking-wide">إيدوغروف</span>
        </div>
        <div className="p-4 h-[calc(100vh-4rem)]">
          <NavContent />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:pr-64 pt-16 md:pt-0 min-h-screen relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}
