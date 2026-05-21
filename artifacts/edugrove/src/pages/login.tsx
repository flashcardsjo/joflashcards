import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin, getGetMeQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import UmmQaisMap from "@/components/map/umm-qais-map";

const loginSchema = z.object({
  email: z.string().email({ message: "البريد الإلكتروني غير صالح" }),
  password: z.string().min(6, { message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (user) {
      setLocation(user.role === "admin" ? "/admin/dashboard" : "/");
    }
  }, [user, setLocation]);

  const loginMutation = useLogin();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({ data }, {
      onSuccess: (res) => {
        // Update cache first so ProtectedRoute sees the user before navigation
        queryClient.setQueryData(getGetMeQueryKey(), res.user);
        if (res.user.role === "admin") {
          setLocation("/admin/dashboard");
        } else {
          setLocation("/");
        }
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "فشل تسجيل الدخول",
          description: err?.data?.error || "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      },
    });
  };

  if (user) return null;

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" dir="rtl">
      <UmmQaisMap plants={[]} interactive={false} />
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-md p-8 bg-card/95 backdrop-blur-xl border border-card-border shadow-2xl rounded-[20px]">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">إيدوغروف</h1>
          <p className="text-muted-foreground text-sm">مرحباً بك في عالم أم قيس السحري</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <Label className="text-card-foreground font-medium">البريد الإلكتروني</Label>
                  <FormControl>
                    <Input
                      placeholder="student@example.com"
                      autoComplete="email"
                      className="bg-background/50 border-input h-12"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-destructive text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <Label className="text-card-foreground font-medium">كلمة المرور</Label>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className="bg-background/50 border-input h-12"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-destructive text-xs" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full h-12 text-lg font-bold rounded-xl shadow-md hover:-translate-y-0.5 transition-transform"
              disabled={loginMutation.isPending}
              data-testid="button-login"
            >
              {loginMutation.isPending ? "جاري الدخول..." : "تسجيل الدخول"}
            </Button>
          </form>
        </Form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          ليس لديك حساب؟{" "}
          <Link href="/register" className="text-primary font-bold hover:underline">
            سجل الآن
          </Link>
        </div>
      </div>
    </div>
  );
}
