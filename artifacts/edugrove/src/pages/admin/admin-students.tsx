import { useState } from "react";
import { useAdminGetStudents, useAdminToggleStudent, getAdminGetStudentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ToggleLeft, ToggleRight, Sprout } from "lucide-react";

const PLANT_EMOJIS = ["🌰", "🌱", "🌿", "🌳", "🌸"];

export default function AdminStudents() {
  const { data: students, isLoading } = useAdminGetStudents();
  const toggleStudent = useAdminToggleStudent();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const filtered = students?.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggle = (id: number, name: string, isActive: boolean) => {
    toggleStudent.mutate({ id }, {
      onSuccess: () => {
        toast({ title: isActive ? `تم تعطيل حساب ${name}` : `تم تفعيل حساب ${name}` });
        queryClient.invalidateQueries({ queryKey: getAdminGetStudentsQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "فشلت العملية" }),
    });
  };

  return (
    <div dir="rtl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">إدارة الطلاب</h1>
        <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
          {students?.length ?? 0} طالب
        </span>
      </div>

      <div className="relative mb-4">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="بحث بالاسم أو البريد..."
          className="pr-10 h-11"
        />
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="w-7 h-7 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="py-3 px-4 text-right font-medium text-gray-600">الطالب</th>
                <th className="py-3 px-4 text-right font-medium text-gray-600">البريد</th>
                <th className="py-3 px-4 text-center font-medium text-gray-600">النقاط</th>
                <th className="py-3 px-4 text-center font-medium text-gray-600">النبتة</th>
                <th className="py-3 px-4 text-center font-medium text-gray-600">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered?.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-800">{s.name}</td>
                  <td className="py-3 px-4 text-gray-500">{s.email}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-xs font-bold">
                      ⭐ {s.totalPoints}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-xl">{PLANT_EMOJIS[s.plantStage ?? 0]}</td>
                  <td className="py-3 px-4 text-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggle(s.id, s.name, s.isActive)}
                      disabled={toggleStudent.isPending}
                      className={`gap-1 h-7 text-xs font-medium ${s.isActive ? "text-green-600 hover:bg-green-50" : "text-red-500 hover:bg-red-50"}`}
                    >
                      {s.isActive
                        ? <><ToggleRight className="w-4 h-4" />نشط</>
                        : <><ToggleLeft className="w-4 h-4" />معطّل</>}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered?.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Sprout className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>لا يوجد طلاب مطابقون</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
