import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { useEffect } from "react";

import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Home from "@/pages/home";
import MyCards from "@/pages/my-cards";
import Store from "@/pages/store";
import Progress from "@/pages/progress";
import Competitions from "@/pages/competitions";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import About from "@/pages/about";
import HowToUse from "@/pages/how-to-use";
import Flip from "@/pages/flip";
import SubjectChapters from "@/pages/subject-chapters";
import ChapterSets from "@/pages/chapter-sets";
import StudentLayout from "@/components/layout/student-layout";
import AdminLayout from "@/components/layout/admin-layout";
import AdminLogin from "@/pages/admin/admin-login";
import AdminDashboard from "@/pages/admin/admin-dashboard";
import AdminCards from "@/pages/admin/admin-cards";
import AdminStudents from "@/pages/admin/admin-students";
import AdminSerials from "@/pages/admin/admin-serials";
import AdminCompetition from "@/pages/admin/admin-competition";

function AdminRedirect() {
  useEffect(() => { window.location.replace("/admin/login"); }, []);
  return null;
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
});

function ProtectedRoute({
  component: Component,
  adminOnly = false,
  fullScreen = false,
}: {
  component: React.ComponentType;
  adminOnly?: boolean;
  fullScreen?: boolean;
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;
    if (!user) { setLocation("/login"); return; }
    if (adminOnly && user.role !== "admin") { setLocation("/"); return; }
  }, [user, isLoading, adminOnly, setLocation]);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return null;
  if (adminOnly && user.role !== "admin") return null;

  if (fullScreen) return <Component />;

  const Layout = adminOnly ? AdminLayout : StudentLayout;
  return <Layout><Component /></Layout>;
}

function PublicRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;
    if (user) {
      setLocation(user.role === "admin" ? "/admin/dashboard" : "/");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (user) return null;
  return <Component />;
}

function AppRouter() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/login" component={() => <PublicRoute component={Login} />} />
      <Route path="/register" component={() => <PublicRoute component={Register} />} />

      {/* Student routes */}
      <Route path="/" component={() => <ProtectedRoute component={Home} />} />
      <Route path="/my-cards" component={() => <ProtectedRoute component={MyCards} />} />
      <Route path="/store" component={() => <ProtectedRoute component={Store} />} />
      <Route path="/progress" component={() => <ProtectedRoute component={Progress} />} />
      <Route path="/competitions" component={() => <ProtectedRoute component={Competitions} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
      <Route path="/settings" component={() => <ProtectedRoute component={Settings} />} />
      <Route path="/about" component={() => <ProtectedRoute component={About} />} />
      <Route path="/how-to-use" component={() => <ProtectedRoute component={HowToUse} />} />
      <Route path="/subjects/:id/chapters" component={() => <ProtectedRoute component={SubjectChapters} />} />
      <Route path="/chapters/:id/sets" component={() => <ProtectedRoute component={ChapterSets} />} />
      <Route path="/flip/:setId" component={() => <ProtectedRoute component={Flip} fullScreen />} />

      {/* Admin routes */}
      <Route path="/admin" component={AdminRedirect} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard" component={() => <ProtectedRoute component={AdminDashboard} adminOnly />} />
      <Route path="/admin/cards" component={() => <ProtectedRoute component={AdminCards} adminOnly />} />
      <Route path="/admin/students" component={() => <ProtectedRoute component={AdminStudents} adminOnly />} />
      <Route path="/admin/serials" component={() => <ProtectedRoute component={AdminSerials} adminOnly />} />
      <Route path="/admin/competition" component={() => <ProtectedRoute component={AdminCompetition} adminOnly />} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
