import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserCheck, ArrowLeft } from "lucide-react";

const StudentLogin = () => {
  const navigate = useNavigate();
  const [rollNumber, setRollNumber] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollNumber.trim() || !password.trim()) { toast.error("Please fill all fields"); return; }
    setLoading(true);

    // Find student by roll number to get email
    // Students login with roll_number as email prefix: rollnumber@suap.student
    const studentEmail = `${rollNumber.toLowerCase().replace(/[^a-z0-9]/g, "")}@suap.student`;
    
    const { error } = await supabase.auth.signInWithPassword({ email: studentEmail, password });
    if (error) { toast.error("Invalid roll number or password"); setLoading(false); return; }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Login failed"); setLoading(false); return; }

    const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "student").maybeSingle();
    if (!role) {
      await supabase.auth.signOut();
      toast.error("You are not registered as a Student");
      setLoading(false);
      return;
    }

    // Check geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { data: student } = await supabase.from("students").select("hod_id").eq("user_id", user.id).maybeSingle();
          if (student) {
            const { data: locConfig } = await supabase.from("location_config").select("*").eq("hod_id", student.hod_id).maybeSingle();
            if (locConfig) {
              const distance = getDistanceFromLatLonInMeters(
                position.coords.latitude, position.coords.longitude,
                locConfig.latitude, locConfig.longitude
              );
              if (distance > locConfig.radius_meters) {
                toast.warning("You are outside campus range. Some features may be restricted.");
              }
            }
          }
          toast.success("Welcome!");
          navigate("/student/dashboard");
        },
        () => {
          toast.warning("Location access denied. Please enable location for full features.");
          navigate("/student/dashboard");
        }
      );
    } else {
      navigate("/student/dashboard");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero bg-noise px-4">
      <div className="w-full max-w-md">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 font-body transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
        <div className="rounded-xl border border-border bg-card p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <UserCheck className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-wider">STUDENT LOGIN</h1>
            <p className="font-body text-muted-foreground mt-1">Mark attendance & view records</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="text" placeholder="Roll Number" value={rollNumber} onChange={e => setRollNumber(e.target.value)} maxLength={50}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <input type="password" placeholder="Password (default: roll number)" value={password} onChange={e => setPassword(e.target.value)} maxLength={100}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <button type="submit" disabled={loading}
              className="w-full font-display text-sm tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:shadow-[0_0_25px_hsl(170_80%_45%/0.4)] transition-all duration-300 disabled:opacity-50">
              {loading ? "LOGGING IN..." : "LOGIN"}
            </button>
          </form>
          <p className="text-center font-body text-sm text-muted-foreground mt-6">
            Student accounts are created by HOD/Admin
          </p>
        </div>
      </div>
    </div>
  );
};

function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number) { return deg * (Math.PI / 180); }

export default StudentLogin;
