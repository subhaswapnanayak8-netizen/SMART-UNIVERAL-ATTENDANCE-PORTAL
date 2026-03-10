import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShieldCheck, ArrowLeft } from "lucide-react";

const HodRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ collegeName: "", department: "", hodName: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.collegeName.trim() || !form.department.trim() || !form.hodName.trim() || !form.email.trim() || !form.password.trim()) {
      toast.error("Please fill all fields");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    
    const { data, error } = await supabase.auth.signUp({ email: form.email, password: form.password });
    if (error) { toast.error(error.message); setLoading(false); return; }
    if (!data.user) { toast.error("Registration failed"); setLoading(false); return; }

    // Insert role
    await supabase.from("user_roles").insert({ user_id: data.user.id, role: "hod" as any });
    
    // Insert HOD profile
    const { error: profileError } = await supabase.from("hod_profiles").insert({
      user_id: data.user.id,
      college_name: form.collegeName,
      department: form.department,
      hod_name: form.hodName,
      email: form.email,
    });
    
    if (profileError) { toast.error(profileError.message); setLoading(false); return; }
    
    toast.success("Registration successful! Redirecting to dashboard...");
    navigate("/hod/dashboard");
    setLoading(false);
  };

  const update = (key: string, val: string) => setForm({ ...form, [key]: val });

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero bg-noise px-4 py-8">
      <div className="w-full max-w-md">
        <button onClick={() => navigate("/hod/login")} className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 font-body transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </button>
        <div className="rounded-xl border border-border bg-card p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-wider">HOD REGISTER</h1>
            <p className="font-body text-muted-foreground mt-1">Create your admin account</p>
          </div>
          <form onSubmit={handleRegister} className="space-y-4">
            <input type="text" placeholder="College Name" value={form.collegeName} onChange={e => update("collegeName", e.target.value)} maxLength={200}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <input type="text" placeholder="Department" value={form.department} onChange={e => update("department", e.target.value)} maxLength={200}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <input type="text" placeholder="HOD Name" value={form.hodName} onChange={e => update("hodName", e.target.value)} maxLength={100}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <input type="email" placeholder="Email" value={form.email} onChange={e => update("email", e.target.value)} maxLength={255}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <input type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={e => update("password", e.target.value)} maxLength={100}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
            <button type="submit" disabled={loading}
              className="w-full font-display text-sm tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:shadow-[0_0_25px_hsl(170_80%_45%/0.4)] transition-all duration-300 disabled:opacity-50">
              {loading ? "REGISTERING..." : "REGISTER"}
            </button>
          </form>
          <p className="text-center font-body text-muted-foreground mt-6">
            Already registered? <button onClick={() => navigate("/hod/login")} className="text-primary hover:underline">Login Here</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default HodRegister;
