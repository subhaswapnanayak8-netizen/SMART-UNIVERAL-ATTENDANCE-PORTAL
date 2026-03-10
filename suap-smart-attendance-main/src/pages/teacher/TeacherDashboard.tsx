import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LayoutDashboard, Users, ClipboardCheck, LogOut, GraduationCap, Menu, User } from "lucide-react";

const CLASS_OPTIONS = ["UG 1st Year", "UG 2nd Year", "UG 3rd Year", "UG 4th Year", "PG 1st Year", "PG 2nd Year"];

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [teacher, setTeacher] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [filterClass, setFilterClass] = useState("");
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split("T")[0]);
  const [showProfile, setShowProfile] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => { loadTeacher(); }, []);

  const loadTeacher = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/teacher/login"); return; }
    const { data } = await supabase.from("teachers").select("*").eq("user_id", user.id).maybeSingle();
    if (!data) { navigate("/teacher/login"); return; }
    setTeacher(data);
    loadData(data.hod_id);
  };

  const loadData = async (hodId: string) => {
    const [s, a] = await Promise.all([
      supabase.from("students").select("*").eq("hod_id", hodId).order("roll_number"),
      supabase.from("attendance").select("*").eq("hod_id", hodId),
    ]);
    setStudents(s.data || []);
    setAttendance(a.data || []);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/teacher/login");
  };

  const handleUpdatePassword = async () => {
    if (!newPassword.trim()) return;
    await supabase.auth.updateUser({ password: newPassword });
    toast.success("Password updated");
    setNewPassword("");
  };

  if (!teacher) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="font-display text-primary animate-pulse-glow">Loading...</div></div>;

  const filteredStudents = filterClass ? students.filter(s => s.class_level === filterClass) : students;
  const filteredAttendance = attendance.filter(a => a.date === filterDate);

  const menuItems = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "students", label: "Students", icon: Users },
    { key: "attendance", label: "Attendance", icon: ClipboardCheck },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {sidebarOpen && <div className="fixed inset-0 bg-background/80 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-6 border-b border-border">
          <h2 className="font-display text-lg font-bold text-primary tracking-wider">SUAP</h2>
          <p className="font-body text-xs text-muted-foreground">Teacher Dashboard</p>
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
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><GraduationCap className="w-4 h-4 text-primary" /></div>
            <div><p className="font-body text-sm text-foreground">{teacher.name}</p><p className="font-body text-xs text-muted-foreground">Teacher</p></div>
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
                <div><span className="font-display text-xs tracking-widest text-muted-foreground">NAME</span><p className="font-body text-lg text-foreground">{teacher.name}</p></div>
                <div><span className="font-display text-xs tracking-widest text-muted-foreground">EMAIL</span><p className="font-body text-lg text-foreground">{teacher.email}</p></div>
                <div>
                  <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">NEW PASSWORD</label>
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Enter new password"
                    className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
                </div>
                <button onClick={handleUpdatePassword} className="font-display text-xs tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground transition-all">UPDATE PASSWORD</button>
              </div>
            </div>
          ) : activeTab === "overview" ? (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-8">OVERVIEW</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="rounded-xl border border-border bg-card p-6">
                  <span className="font-body text-sm text-muted-foreground">Total Students</span>
                  <p className="font-display text-3xl font-bold text-foreground mt-2">{students.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-6">
                  <span className="font-body text-sm text-muted-foreground">Today's Records</span>
                  <p className="font-display text-3xl font-bold text-foreground mt-2">{filteredAttendance.length}</p>
                </div>
              </div>
            </div>
          ) : activeTab === "students" ? (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">STUDENTS</h2>
              <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="mb-4 px-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body text-sm focus:outline-none focus:border-primary transition-colors">
                <option value="">All Classes</option>
                {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="rounded-xl border border-border bg-card overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-border">
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ROLL NO</th>
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">NAME</th>
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground hidden sm:table-cell">CLASS</th>
                  </tr></thead>
                  <tbody>
                    {filteredStudents.length === 0 && <tr><td colSpan={3} className="text-center py-8 font-body text-muted-foreground">No students</td></tr>}
                    {filteredStudents.map(s => (
                      <tr key={s.id} className="border-b border-border/50 hover:bg-secondary/30">
                        <td className="px-6 py-4 font-body text-primary font-semibold">{s.roll_number}</td>
                        <td className="px-6 py-4 font-body text-foreground">{s.name}</td>
                        <td className="px-6 py-4 font-body text-muted-foreground hidden sm:table-cell">{s.class_level}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">ATTENDANCE</h2>
              <div className="flex flex-wrap gap-3 mb-6">
                <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body text-sm focus:outline-none focus:border-primary transition-colors">
                  <option value="">All Classes</option>
                  {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body text-sm focus:outline-none focus:border-primary transition-colors" />
              </div>
              <div className="rounded-xl border border-border bg-card overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-border">
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ROLL NO</th>
                    <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">NAME</th>
                    <th className="text-right px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">STATUS</th>
                  </tr></thead>
                  <tbody>
                    {filteredStudents.map(s => {
                      const rec = filteredAttendance.find(a => a.student_id === s.id);
                      return (
                        <tr key={s.id} className="border-b border-border/50 hover:bg-secondary/30">
                          <td className="px-6 py-4 font-body text-primary font-semibold">{s.roll_number}</td>
                          <td className="px-6 py-4 font-body text-foreground">{s.name}</td>
                          <td className="px-6 py-4 text-right">
                            <span className={`font-body text-xs px-3 py-1 rounded-full ${rec?.status === "present" ? "bg-primary/10 text-primary" : rec?.status === "absent" ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground"}`}>
                              {rec?.status?.toUpperCase() || "NOT MARKED"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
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

export default TeacherDashboard;
