import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Save } from "lucide-react";

const HodProfile = ({ hodProfile, onUpdate }: { hodProfile: any; onUpdate: () => void }) => {
  const [form, setForm] = useState({
    hodName: hodProfile.hod_name,
    collegeName: hodProfile.college_name,
    department: hodProfile.department,
  });
  const [newPassword, setNewPassword] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from("hod_profiles").update({
      hod_name: form.hodName,
      college_name: form.collegeName,
      department: form.department,
    }).eq("id", hodProfile.id);

    if (newPassword.trim()) {
      await supabase.auth.updateUser({ password: newPassword });
    }

    toast.success("Profile updated");
    onUpdate();
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">PROFILE</h2>
      <div className="rounded-xl border border-border bg-card p-8 max-w-lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">HOD NAME</label>
            <input type="text" value={form.hodName} onChange={e => setForm({ ...form, hodName: e.target.value })} maxLength={100}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">COLLEGE</label>
            <input type="text" value={form.collegeName} onChange={e => setForm({ ...form, collegeName: e.target.value })} maxLength={200}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">DEPARTMENT</label>
            <input type="text" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} maxLength={200}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">NEW PASSWORD (optional)</label>
            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Leave blank to keep current" maxLength={100}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <button type="submit" className="flex items-center gap-2 font-display text-xs tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground transition-all">
            <Save className="w-4 h-4" /> SAVE CHANGES
          </button>
        </form>
      </div>
    </div>
  );
};

export default HodProfile;
