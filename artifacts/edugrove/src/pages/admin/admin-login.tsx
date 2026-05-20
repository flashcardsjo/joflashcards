import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Shield } from "lucide-react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const adminLogin = useAdminLogin();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adminLogin.mutate({ data: { password } }, {
      onSuccess: (res) => {
        queryClient.setQueryData(getGetMeQueryKey(), res.user);
        setLocation("/admin/dashboard");
      },
      onError: () => toast({ variant: "destructive", title: "كلمة المرور غير صحيحة" }),
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center" dir="rtl">
      <div className="w-full max-w-sm bg-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-teal-500/20 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-teal-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">لوحة الإدارة</h1>
          <p className="text-slate-400 text-sm mt-1">إيدوغروف</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-slate-300 text-sm font-medium block mb-2">كلمة المرور</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 h-12"
              data-testid="input-admin-password"
            />
          </div>
          <Button type="submit" disabled={adminLogin.isPending} className="w-full h-12 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold">
            {adminLogin.isPending ? "جاري الدخول..." : "دخول"}
          </Button>
        </form>
        <div className="mt-4 text-center text-slate-500 text-xs">للاستخدام الرسمي فقط</div>
      </div>
    </div>
  );
}
