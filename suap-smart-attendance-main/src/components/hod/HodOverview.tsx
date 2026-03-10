import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, GraduationCap, ClipboardCheck, Activity } from "lucide-react";

const HodOverview = ({ hodId }: { hodId: string }) => {
  const [stats, setStats] = useState({ students: 0, teachers: 0, todayAttendance: 0 });

  useEffect(() => {
    const load = async () => {
      const [s, t, a] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }).eq("hod_id", hodId),
        supabase.from("teachers").select("id", { count: "exact", head: true }).eq("hod_id", hodId),
        supabase.from("attendance").select("id", { count: "exact", head: true }).eq("hod_id", hodId).eq("date", new Date().toISOString().split("T")[0]),
      ]);
      setStats({
        students: s.count || 0,
        teachers: t.count || 0,
        todayAttendance: a.count || 0,
      });
    };
    load();
  }, [hodId]);

  const cards = [
    { label: "Total Students", value: stats.students, icon: Users, color: "text-primary" },
    { label: "Total Teachers", value: stats.teachers, icon: GraduationCap, color: "text-accent" },
    { label: "Today's Attendance", value: stats.todayAttendance, icon: ClipboardCheck, color: "text-primary" },
  ];

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-8">OVERVIEW</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <card.icon className={`w-6 h-6 ${card.color}`} />
              <span className="font-body text-sm text-muted-foreground">{card.label}</span>
            </div>
            <p className="font-display text-3xl font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-5 h-5 text-primary" />
          <h3 className="font-display text-sm tracking-widest text-foreground">RECENT ACTIVITY</h3>
        </div>
        <p className="font-body text-muted-foreground">No recent activity yet. Start by adding teachers and students.</p>
      </div>
    </div>
  );
};

export default HodOverview;
