import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

const HodLeaves = ({ hodId }: { hodId: string }) => {
  const [leaves, setLeaves] = useState<any[]>([]);

  useEffect(() => { load(); }, [hodId]);

  const load = async () => {
    const { data } = await supabase.from("leave_requests").select("*, students(name, roll_number, class_level)").eq("hod_id", hodId).order("created_at", { ascending: false });
    setLeaves(data || []);
  };

  const updateStatus = async (id: string, status: "accepted" | "declined") => {
    await supabase.from("leave_requests").update({ status }).eq("id", id);
    toast.success(`Leave ${status}`);
    load();
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">LEAVE REQUESTS</h2>
      <div className="rounded-xl border border-border bg-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ROLL NO</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground hidden sm:table-cell">CLASS</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">REASON</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">DAYS</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">STATUS</th>
              <th className="text-right px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 font-body text-muted-foreground">No leave requests</td></tr>
            )}
            {leaves.map(l => (
              <tr key={l.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4 font-body text-primary font-semibold">{l.students?.roll_number}</td>
                <td className="px-6 py-4 font-body text-muted-foreground hidden sm:table-cell">{l.students?.class_level}</td>
                <td className="px-6 py-4 font-body text-foreground max-w-[200px] truncate">{l.reason}</td>
                <td className="px-6 py-4 font-body text-foreground">{l.num_days}</td>
                <td className="px-6 py-4">
                  <span className={`font-body text-xs px-3 py-1 rounded-full ${
                    l.status === "accepted" ? "bg-primary/10 text-primary" :
                    l.status === "declined" ? "bg-destructive/10 text-destructive" :
                    "bg-accent/10 text-accent"
                  }`}>{l.status.toUpperCase()}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  {l.status === "pending" && (
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => updateStatus(l.id, "accepted")} className="p-1 rounded text-primary hover:bg-primary/10 transition-colors"><Check className="w-4 h-4" /></button>
                      <button onClick={() => updateStatus(l.id, "declined")} className="p-1 rounded text-destructive hover:bg-destructive/10 transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HodLeaves;
