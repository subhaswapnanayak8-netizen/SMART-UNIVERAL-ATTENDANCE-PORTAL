import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShieldCheck, ArrowLeft } from "lucide-react";

const HodLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    // Check role
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Login failed"); setLoading(false); return; }
    
    const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "hod").maybeSingle();
    if (!role) {
      await supabase.auth.signOut();
      toast.error("You are not registered as an HOD");
      setLoading(false);
      return;
    }
    toast.success("Welcome back!");
    navigate("/hod/dashboard");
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
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-wider">HOD LOGIN</h1>
            <p className="font-body text-muted-foreground mt-1">Access your admin dashboard</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} maxLength={255}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} maxLength={100}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <button type="submit" disabled={loading}
              className="w-full font-display text-sm tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:shadow-[0_0_25px_hsl(170_80%_45%/0.4)] transition-all duration-300 disabled:opacity-50">
              {loading ? "LOGGING IN..." : "LOGIN"}
            </button>
          </form>
          <p className="text-center font-body text-muted-foreground mt-6">
            Not registered? <button onClick={() => navigate("/hod/register")} className="text-primary hover:underline">Register Here</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default HodLogin;
