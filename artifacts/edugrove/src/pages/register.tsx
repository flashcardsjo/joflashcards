import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister, getGetMeQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import UmmQaisMap from "@/components/map/umm-qais-map";

const registerSchema = z.object({
  name: z.string().min(2, { message: "الاسم يجب أن يكون حرفين على الأقل" }),
  email: z.string().email({ message: "البريد الإلكتروني غير صالح" }),
  password: z.string().min(6, { message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
  phone: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  if (user) {
    if (user.role === 'admin') setLocation('/admin/dashboard');
    else setLocation('/');
  }

  const registerMutation = useRegister();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", phone: "" },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate({ data }, {
      onSuccess: (res) => {
        // Update cache so ProtectedRoute sees the user immediately
        queryClient.setQueryData(getGetMeQueryKey(), res.user);
        setLocation("/");
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "فشل التسجيل",
          description: err.message || "حدث خطأ أثناء التسجيل",
        });
      }
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" dir="rtl">
      <UmmQaisMap plants={[]} interactive={false} />
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-md p-8 bg-card/95 backdrop-blur-xl border border-card-border shadow-2xl rounded-[20px] max-h-screen overflow-y-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-serif font-bold text-primary mb-2">حساب جديد</h1>
          <p className="text-muted-foreground text-sm">انضم إلى أصدقاء أم قيس</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <Label className="text-card-foreground font-medium">الاسم الكامل</Label>
                  <FormControl>
                    <Input placeholder="أحمد محمد" className="bg-background/50 h-11" {...field} />
                  </FormControl>
                  <FormMessage className="text-destructive text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <Label className="text-card-foreground font-medium">البريد الإلكتروني</Label>
                  <FormControl>
                    <Input placeholder="student@example.com" className="bg-background/50 h-11" {...field} />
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
                    <Input type="password" placeholder="••••••••" className="bg-background/50 h-11" {...field} />
                  </FormControl>
                  <FormMessage className="text-destructive text-xs" />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <Label className="text-card-foreground font-medium">رقم الهاتف (اختياري)</Label>
                  <FormControl>
                    <Input placeholder="0790000000" className="bg-background/50 h-11" {...field} />
                  </FormControl>
                  <FormMessage className="text-destructive text-xs" />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full h-12 mt-2 text-lg font-bold rounded-xl shadow-md hover:-translate-y-0.5 transition-transform" 
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "جاري التسجيل..." : "إنشاء حساب"}
            </Button>
          </form>
        </Form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="text-primary font-bold hover:underline">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
}
