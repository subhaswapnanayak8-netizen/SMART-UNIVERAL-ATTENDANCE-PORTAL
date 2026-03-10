import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  LayoutDashboard, Users, GraduationCap, ClipboardCheck,
  FileText, MapPin, LogOut, ShieldCheck, Menu, X, User
} from "lucide-react";
import HodOverview from "@/components/hod/HodOverview";
import HodTeachers from "@/components/hod/HodTeachers";
import HodStudents from "@/components/hod/HodStudents";
import HodAttendance from "@/components/hod/HodAttendance";
import HodLeaves from "@/components/hod/HodLeaves";
import HodLocation from "@/components/hod/HodLocation";
import HodProfile from "@/components/hod/HodProfile";

const menuItems = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "teachers", label: "Teachers", icon: GraduationCap },
  { key: "students", label: "Students", icon: Users },
  { key: "attendance", label: "Attendance", icon: ClipboardCheck },
  { key: "leaves", label: "Leaves", icon: FileText },
  { key: "location", label: "Location Config", icon: MapPin },
];

const HodDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [hodProfile, setHodProfile] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/hod/login"); return; }
    const { data } = await supabase.from("hod_profiles").select("*").eq("user_id", user.id).maybeSingle();
    if (!data) { navigate("/hod/login"); return; }
    setHodProfile(data);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/hod/login");
    toast.success("Signed out");
  };

  if (!hodProfile) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="font-display text-primary animate-pulse-glow">Loading...</div></div>;

  const renderContent = () => {
    if (showProfile) return <HodProfile hodProfile={hodProfile} onUpdate={loadProfile} />;
    switch (activeTab) {
      case "overview": return <HodOverview hodId={hodProfile.id} />;
      case "teachers": return <HodTeachers hodId={hodProfile.id} />;
      case "students": return <HodStudents hodId={hodProfile.id} />;
      case "attendance": return <HodAttendance hodId={hodProfile.id} />;
      case "leaves": return <HodLeaves hodId={hodProfile.id} />;
      case "location": return <HodLocation hodId={hodProfile.id} />;
      default: return <HodOverview hodId={hodProfile.id} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-background/80 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-6 border-b border-border">
          <h2 className="font-display text-lg font-bold text-primary tracking-wider">SUAP</h2>
          <p className="font-body text-xs text-muted-foreground">HOD Dashboard</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => { setActiveTab(item.key); setShowProfile(false); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-body text-sm transition-all ${
                activeTab === item.key && !showProfile
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-body text-sm text-foreground">{hodProfile.hod_name}</p>
              <p className="font-body text-xs text-muted-foreground">HOD</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-destructive hover:bg-destructive/10 font-body text-sm transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen">
        <header className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-8">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-foreground">
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden lg:block" />
          <button onClick={() => { setShowProfile(true); setSidebarOpen(false); }} className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
            <User className="w-4 h-4 text-primary" />
          </button>
        </header>
        <div className="p-4 lg:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default HodDashboard;
