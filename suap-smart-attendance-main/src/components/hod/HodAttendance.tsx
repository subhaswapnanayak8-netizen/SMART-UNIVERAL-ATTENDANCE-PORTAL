import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const CLASS_OPTIONS = [
  "UG 1st Year", "UG 2nd Year", "UG 3rd Year", "UG 4th Year",
  "PG 1st Year", "PG 2nd Year",
];

const HodAttendance = ({ hodId }: { hodId: string }) => {
  const [filterClass, setFilterClass] = useState("");
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split("T")[0]);
  const [viewMode, setViewMode] = useState<"daily" | "monthly">("daily");
  const [records, setRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => { load(); }, [hodId, filterClass, filterDate, viewMode]);

  const load = async () => {
    // Load students
    let q = supabase.from("students").select("*").eq("hod_id", hodId);
    if (filterClass) q = q.eq("class_level", filterClass);
    const { data: studs } = await q.order("roll_number");
    setStudents(studs || []);

    // Load attendance
    let aq = supabase.from("attendance").select("*").eq("hod_id", hodId);
    if (viewMode === "daily") {
      aq = aq.eq("date", filterDate);
    } else {
      const monthStart = filterDate.substring(0, 7) + "-01";
      const d = new Date(monthStart);
      d.setMonth(d.getMonth() + 1);
      const monthEnd = d.toISOString().split("T")[0];
      aq = aq.gte("date", monthStart).lt("date", monthEnd);
    }
    const { data: att } = await aq;
    setRecords(att || []);
  };

  // Calculate attendance percentage per student
  const getAttendanceStats = () => {
    const studentIds = (filterClass ? students : students).map(s => s.id);
    const statsMap: Record<string, { present: number; total: number }> = {};
    studentIds.forEach(id => { statsMap[id] = { present: 0, total: 0 }; });

    records.forEach(r => {
      if (statsMap[r.student_id]) {
        statsMap[r.student_id].total++;
        if (r.status === "present") statsMap[r.student_id].present++;
      }
    });

    return students.map(s => ({
      ...s,
      present: statsMap[s.id]?.present || 0,
      total: statsMap[s.id]?.total || 0,
      percentage: statsMap[s.id]?.total ? Math.round((statsMap[s.id].present / statsMap[s.id].total) * 100) : 0,
    })).sort((a, b) => b.percentage - a.percentage);
  };

  const stats = getAttendanceStats();

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">ATTENDANCE</h2>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
          className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body text-sm focus:outline-none focus:border-primary transition-colors">
          <option value="">All Classes</option>
          {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
          className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body text-sm focus:outline-none focus:border-primary transition-colors" />
        <div className="flex rounded-lg border border-border overflow-hidden">
          <button onClick={() => setViewMode("daily")}
            className={`px-4 py-2 font-body text-sm transition-colors ${viewMode === "daily" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
            Daily
          </button>
          <button onClick={() => setViewMode("monthly")}
            className={`px-4 py-2 font-body text-sm transition-colors ${viewMode === "monthly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
            Monthly
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ROLL NO</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">NAME</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground hidden sm:table-cell">CLASS</th>
              <th className="text-right px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">
                {viewMode === "daily" ? "STATUS" : "ATTENDANCE %"}
              </th>
            </tr>
          </thead>
          <tbody>
            {stats.length === 0 && (
              <tr><td colSpan={4} className="text-center py-8 font-body text-muted-foreground">No records found</td></tr>
            )}
            {stats.map(s => {
              const dailyRecord = viewMode === "daily" ? records.find(r => r.student_id === s.id) : null;
              return (
                <tr key={s.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                  <td className="px-6 py-4 font-body text-primary font-semibold">{s.roll_number}</td>
                  <td className="px-6 py-4 font-body text-foreground">{s.name}</td>
                  <td className="px-6 py-4 font-body text-muted-foreground hidden sm:table-cell">{s.class_level}</td>
                  <td className="px-6 py-4 text-right">
                    {viewMode === "daily" ? (
                      <span className={`font-body text-sm px-3 py-1 rounded-full ${
                        dailyRecord?.status === "present" ? "bg-primary/10 text-primary" :
                        dailyRecord?.status === "absent" ? "bg-destructive/10 text-destructive" :
                        "bg-secondary text-muted-foreground"
                      }`}>
                        {dailyRecord?.status?.toUpperCase() || "NOT MARKED"}
                      </span>
                    ) : (
                      <span className={`font-display text-sm font-bold ${s.percentage >= 75 ? "text-primary" : s.percentage >= 50 ? "text-accent" : "text-destructive"}`}>
                        {s.percentage}%
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HodAttendance;
