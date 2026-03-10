import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LayoutDashboard, ClipboardCheck, FileText, LogOut, UserCheck, Menu, User, Save } from "lucide-react";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [student, setStudent] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [todayMarked, setTodayMarked] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [leaveForm, setLeaveForm] = useState({ reason: "", numDays: "1" });
  const [leaves, setLeaves] = useState<any[]>([]);
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");

  useEffect(() => { loadStudent(); }, []);

  const loadStudent = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/student/login"); return; }
    const { data } = await supabase.from("students").select("*").eq("user_id", user.id).maybeSingle();
    if (!data) { navigate("/student/login"); return; }
    setStudent(data);
    loadData(data);
  };

  const loadData = async (stu: any) => {
    const today = new Date().toISOString().split("T")[0];
    const [att, todayAtt, lv] = await Promise.all([
      supabase.from("attendance").select("*").eq("student_id", stu.id).order("date", { ascending: false }),
      supabase.from("attendance").select("*").eq("student_id", stu.id).eq("date", today).maybeSingle(),
      supabase.from("leave_requests").select("*").eq("student_id", stu.id).order("created_at", { ascending: false }),
    ]);
    setAttendanceRecords(att.data || []);
    setTodayMarked(!!todayAtt.data);
    setLeaves(lv.data || []);
  };

  const handleMarkAttendance = async (status: "present" | "absent") => {
    if (!student) return;
    
    // Check geolocation for present
    if (status === "present") {
      const { data: locConfig } = await supabase.from("location_config").select("*").eq("hod_id", student.hod_id).maybeSingle();
      if (locConfig) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
          });
          const distance = getDistanceFromLatLonInMeters(pos.coords.latitude, pos.coords.longitude, locConfig.latitude, locConfig.longitude);
          if (distance > locConfig.radius_meters) {
            toast.error(`You are ${Math.round(distance)}m from campus. Max allowed: ${locConfig.radius_meters}m`);
            return;
          }
        } catch {
          toast.error("Location access required to mark present");
          return;
        }
      }
    }

    const { error } = await supabase.from("attendance").insert({
      student_id: student.id,
      hod_id: student.hod_id,
      status,
    });
    if (error) {
      if (error.message.includes("duplicate")) toast.error("Already marked today");
      else toast.error(error.message);
      return;
    }
    toast.success(`Marked as ${status}`);
    setTodayMarked(true);
    loadData(student);
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveForm.reason.trim()) { toast.error("Enter reason"); return; }
    await supabase.from("leave_requests").insert({
      student_id: student.id,
      hod_id: student.hod_id,
      reason: leaveForm.reason,
      num_days: parseInt(leaveForm.numDays) || 1,
    });
    toast.success("Leave request submitted");
    setLeaveForm({ reason: "", numDays: "1" });
    loadData(student);
  };

  const handleUpdateProfile = async () => {
    const updates: any = {};
    if (newEmail.trim()) updates.email = newEmail;
    if (newPassword.trim()) await supabase.auth.updateUser({ password: newPassword });
    if (newEmail.trim()) await supabase.from("students").update({ email: newEmail }).eq("id", student.id);
    toast.success("Profile updated");
    setNewPassword("");
    setNewEmail("");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/student/login");
  };

  if (!student) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="font-display text-primary animate-pulse-glow">Loading...</div></div>;

  const totalRecords = attendanceRecords.length;
  const presentCount = attendanceRecords.filter(a => a.status === "present").length;
  const attendancePercentage = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

  const menuItems = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "mark", label: "Mark Attendance", icon: ClipboardCheck },
    { key: "leave", label: "Apply Leave", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {sidebarOpen && <div className="fixed inset-0 bg-background/80 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-6 border-b border-border">
          <h2 className="font-display text-lg font-bold text-primary tracking-wider">SUAP</h2>
          <p className="font-body text-xs text-muted-foreground">Student Dashboard</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map(item => (
            <button key={item.key} onClick={() => { setActiveTab(item.key); setShowProfile(false); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-body text-sm transition-all ${activeTab === item.key && !showProfile ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground hover:bg-secondary"}`}>
              <item.icon className="w-4 h-4" /> {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><UserCheck className="w-4 h-4 text-primary" /></div>
            <div><p className="font-body text-sm text-foreground">{student.name}</p><p className="font-body text-xs text-muted-foreground">Student</p></div>
          </div>
          <button onClick={handleSignOut} className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-destructive hover:bg-destructive/10 font-body text-sm transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-h-screen">
        <header className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-8">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden"><Menu className="w-6 h-6 text-foreground" /></button>
          <div className="hidden lg:block" />
          <button onClick={() => setShowProfile(!showProfile)} className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
            <User className="w-4 h-4 text-primary" />
          </button>
        </header>
        <div className="p-4 lg:p-8">
          {showProfile ? (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">PROFILE</h2>
              <div className="rounded-xl border border-border bg-card p-8 max-w-lg space-y-4">
                <div><span className="font-display text-xs tracking-widest text-muted-foreground">NAME</span><p className="font-body text-lg text-foreground">{student.name}</p></div>
                <div><span className="font-display text-xs tracking-widest text-muted-foreground">ROLL NUMBER</span><p className="font-body text-lg text-primary">{student.roll_number}</p></div>
                <div><span className="font-display text-xs tracking-widest text-muted-foreground">CLASS</span><p className="font-body text-lg text-foreground">{student.class_level}</p></div>
                <div>
                  <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">EMAIL</label>
                  <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder={student.email || "Add email"}
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">NEW PASSWORD</label>
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Enter new password"
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
                </div>
                <button onClick={handleUpdateProfile} className="flex items-center gap-2 font-display text-xs tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground transition-all">
                  <Save className="w-4 h-4" /> SAVE CHANGES
                </button>
              </div>
            </div>
          ) : activeTab === "overview" ? (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-8">OVERVIEW</h2>
              {/* Student Info Card */}
              <div className="rounded-xl border border-border bg-card p-8 mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div><span className="font-display text-xs tracking-widest text-muted-foreground">NAME</span><p className="font-body text-xl text-foreground mt-1">{student.name}</p></div>
                  <div><span className="font-display text-xs tracking-widest text-muted-foreground">ROLL NUMBER</span><p className="font-body text-xl text-primary mt-1">{student.roll_number}</p></div>
                  <div><span className="font-display text-xs tracking-widest text-muted-foreground">CURRENT BATCH</span><p className="font-body text-xl text-foreground mt-1">{student.class_level}</p></div>
                  <div>
                    <span className="font-display text-xs tracking-widest text-muted-foreground">ATTENDANCE</span>
                    <p className={`font-display text-3xl font-bold mt-1 ${attendancePercentage >= 75 ? "text-primary" : attendancePercentage >= 50 ? "text-accent" : "text-destructive"}`}>
                      {attendancePercentage}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-display text-sm tracking-widest text-foreground mb-4">RECENT ACTIVITY</h3>
                {attendanceRecords.slice(0, 7).length === 0 ? (
                  <p className="font-body text-muted-foreground">No activity yet</p>
                ) : (
                  <div className="space-y-2">
                    {attendanceRecords.slice(0, 7).map(a => (
                      <div key={a.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                        <span className="font-body text-sm text-muted-foreground">{a.date}</span>
                        <span className={`font-body text-xs px-3 py-1 rounded-full ${a.status === "present" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                          {a.status.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === "mark" ? (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-8">MARK ATTENDANCE</h2>
              <div className="rounded-xl border border-border bg-card p-8 max-w-md mx-auto text-center">
                {todayMarked ? (
                  <div>
                    <ClipboardCheck className="w-16 h-16 text-primary mx-auto mb-4" />
                    <p className="font-display text-lg text-foreground mb-2">ALREADY MARKED</p>
                    <p className="font-body text-muted-foreground">You have already marked your attendance for today.</p>
                  </div>
                ) : (
                  <div>
                    <p className="font-body text-lg text-muted-foreground mb-8">Mark your attendance for today</p>
                    <div className="flex gap-4 justify-center">
                      <button onClick={() => handleMarkAttendance("present")}
                        className="font-display text-sm tracking-widest px-8 py-4 rounded-xl bg-primary text-primary-foreground hover:shadow-[0_0_25px_hsl(170_80%_45%/0.4)] transition-all duration-300">
                        PRESENT
                      </button>
                      <button onClick={() => handleMarkAttendance("absent")}
                        className="font-display text-sm tracking-widest px-8 py-4 rounded-xl border border-destructive text-destructive hover:bg-destructive/10 transition-all duration-300">
                        ABSENT
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">APPLY LEAVE</h2>
              <form onSubmit={handleLeaveSubmit} className="rounded-xl border border-border bg-card p-8 max-w-lg space-y-4 mb-8">
                <div>
                  <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">REASON</label>
                  <textarea value={leaveForm.reason} onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })} rows={3} maxLength={500}
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>
                <div>
                  <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">NUMBER OF DAYS</label>
                  <input type="number" min="1" max="30" value={leaveForm.numDays} onChange={e => setLeaveForm({ ...leaveForm, numDays: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body focus:outline-none focus:border-primary transition-colors" />
                </div>
                <button type="submit" className="font-display text-xs tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground transition-all">SUBMIT</button>
              </form>

              {/* Leave history */}
              <h3 className="font-display text-sm tracking-widest text-foreground mb-4">LEAVE HISTORY</h3>
              <div className="rounded-xl border border-border bg-card overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-border">
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">REASON</th>
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">DAYS</th>
                    <th className="text-right px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">STATUS</th>
                  </tr></thead>
                  <tbody>
                    {leaves.length === 0 && <tr><td colSpan={3} className="text-center py-8 font-body text-muted-foreground">No leave requests</td></tr>}
                    {leaves.map(l => (
                      <tr key={l.id} className="border-b border-border/50">
                        <td className="px-6 py-4 font-body text-foreground max-w-[200px] truncate">{l.reason}</td>
                        <td className="px-6 py-4 font-body text-foreground">{l.num_days}</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`font-body text-xs px-3 py-1 rounded-full ${l.status === "accepted" ? "bg-primary/10 text-primary" : l.status === "declined" ? "bg-destructive/10 text-destructive" : "bg-accent/10 text-accent"}`}>
                            {l.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default StudentDashboard;
