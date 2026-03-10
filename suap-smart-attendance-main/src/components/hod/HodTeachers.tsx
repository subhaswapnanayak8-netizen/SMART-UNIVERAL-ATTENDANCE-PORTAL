import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

const HodTeachers = ({ hodId }: { hodId: string }) => {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, [hodId]);

  const load = async () => {
    const { data } = await supabase.from("teachers").select("*").eq("hod_id", hodId).order("created_at", { ascending: false });
    setTeachers(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      toast.error("Fill all fields");
      return;
    }
    setLoading(true);

    try {
      if (editId) {
        const { error } = await supabase.from("teachers").update({ name: form.name, email: form.email, password_text: form.password }).eq("id", editId);
        if (error) throw error;
        toast.success("Teacher updated");
      } else {
        const { data, error } = await supabase.functions.invoke("create-user", {
          body: {
            email: form.email,
            password: form.password,
            role: "teacher",
            metadata: {
              hod_id: hodId,
              name: form.name,
              email: form.email,
              password_text: form.password,
            },
          },
        });
        if (error || data?.error) throw new Error(data?.error || error?.message || "Failed to create teacher");
        toast.success("Teacher added");
      }

      setForm({ name: "", email: "", password: "" });
      setShowForm(false);
      setEditId(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (t: any) => {
    setForm({ name: t.name, email: t.email, password: t.password_text });
    setEditId(t.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this teacher?")) return;
    await supabase.from("teachers").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-display text-2xl font-bold text-foreground tracking-wider">TEACHERS</h2>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: "", email: "", password: "" }); }}
          className="flex items-center gap-2 font-display text-xs tracking-widest px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:shadow-[0_0_20px_hsl(170_80%_45%/0.3)] transition-all">
          <Plus className="w-4 h-4" /> ADD TEACHER
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input type="text" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={100}
              className="px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} maxLength={255}
              className="px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            <input type="text" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} maxLength={100}
              className="px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="font-display text-xs tracking-widest px-6 py-2 rounded-lg bg-primary text-primary-foreground transition-all disabled:opacity-50">
              {loading ? "SAVING..." : editId ? "UPDATE" : "ADD"}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditId(null); }}
              className="font-display text-xs tracking-widest px-6 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors">
              CANCEL
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">NAME</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground hidden sm:table-cell">EMAIL</th>
              <th className="text-right px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {teachers.length === 0 && (
              <tr><td colSpan={3} className="text-center py-8 font-body text-muted-foreground">No teachers added yet</td></tr>
            )}
            {teachers.map((t) => (
              <tr key={t.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4 font-body text-foreground">{t.name}</td>
                <td className="px-6 py-4 font-body text-muted-foreground hidden sm:table-cell">{t.email}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEdit(t)} className="text-muted-foreground hover:text-primary mr-3 transition-colors"><Pencil className="w-4 h-4 inline" /></button>
                  <button onClick={() => handleDelete(t.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HodTeachers;
