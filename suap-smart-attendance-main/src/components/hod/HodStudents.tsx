import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Search, ArrowUpDown, ChevronUp, Pencil } from "lucide-react";

const CLASS_OPTIONS = [
  "UG 1st Year", "UG 2nd Year", "UG 3rd Year", "UG 4th Year",
  "PG 1st Year", "PG 2nd Year",
];

const HodStudents = ({ hodId }: { hodId: string }) => {
  const [students, setStudents] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", rollNumber: "", classLevel: "UG 1st Year", password: "" });
  const [filterClass, setFilterClass] = useState("");
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, [hodId]);

  const load = async () => {
    const { data } = await supabase.from("students").select("*").eq("hod_id", hodId).order("roll_number");
    setStudents(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.rollNumber.trim()) { toast.error("Fill all fields"); return; }
    setLoading(true);

    try {
      if (editId) {
        const { error } = await supabase.from("students").update({
          name: form.name,
          roll_number: form.rollNumber,
          class_level: form.classLevel,
          password_text: form.password || form.rollNumber,
        }).eq("id", editId);
        if (error) throw error;
        toast.success("Student updated");
      } else {
        const pwd = form.password || form.rollNumber;
        const studentEmail = `${form.rollNumber.toLowerCase().replace(/[^a-z0-9]/g, "")}@suap.student`;

        const { data, error } = await supabase.functions.invoke("create-user", {
          body: {
            email: studentEmail,
            password: pwd,
            role: "student",
            metadata: {
              hod_id: hodId,
              name: form.name,
              roll_number: form.rollNumber,
              class_level: form.classLevel,
              password_text: pwd,
            },
          },
        });
        if (error || data?.error) throw new Error(data?.error || error?.message || "Failed to create student");
        toast.success("Student added");
      }

      setForm({ name: "", rollNumber: "", classLevel: "UG 1st Year", password: "" });
      setShowForm(false);
      setEditId(null);
      await load();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (s: any) => {
    setForm({ name: s.name, rollNumber: s.roll_number, classLevel: s.class_level, password: s.password_text });
    setEditId(s.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this student?")) return;
    await supabase.from("students").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  const handleDeleteBatch = async () => {
    if (!filterClass) { toast.error("Select a class first"); return; }
    if (!confirm(`Delete ALL students in ${filterClass}?`)) return;
    await supabase.from("students").delete().eq("hod_id", hodId).eq("class_level", filterClass);
    toast.success("Batch deleted");
    load();
  };

  const handlePromote = async () => {
    if (!filterClass) { toast.error("Select a class first"); return; }
    const classIndex = CLASS_OPTIONS.indexOf(filterClass);
    if (classIndex === 3) { toast.error("UG 4th Year can't be promoted further"); return; }
    if (classIndex === 5) { toast.error("PG 2nd Year can't be promoted further"); return; }
    const nextClass = CLASS_OPTIONS[classIndex + 1];
    if (!confirm(`Promote all ${filterClass} students to ${nextClass}?`)) return;
    
    await supabase.from("students").update({ class_level: nextClass }).eq("hod_id", hodId).eq("class_level", filterClass);
    toast.success(`Promoted to ${nextClass}`);
    load();
  };

  let filtered = students;
  if (filterClass) filtered = filtered.filter(s => s.class_level === filterClass);
  if (search) filtered = filtered.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.roll_number.toLowerCase().includes(search.toLowerCase()));
  if (!sortAsc) filtered = [...filtered].reverse();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground tracking-wider">STUDENTS</h2>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: "", rollNumber: "", classLevel: "UG 1st Year", password: "" }); }}
          className="flex items-center gap-2 font-display text-xs tracking-widest px-4 py-2 rounded-lg bg-primary text-primary-foreground transition-all">
          <Plus className="w-4 h-4" /> ADD STUDENT
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input type="text" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={100}
              className="px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            <input type="text" placeholder="Roll Number" value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} maxLength={50}
              className="px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            <select value={form.classLevel} onChange={e => setForm({ ...form, classLevel: e.target.value })}
              className="px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body focus:outline-none focus:border-primary transition-colors">
              {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="text" placeholder="Password (default=roll)" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} maxLength={100}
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

      {/* Filters & Batch Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search name or roll..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors text-sm" />
        </div>
        <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
          className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground font-body text-sm focus:outline-none focus:border-primary transition-colors">
          <option value="">All Classes</option>
          {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button onClick={() => setSortAsc(!sortAsc)} className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground font-body text-sm transition-colors">
          <ArrowUpDown className="w-4 h-4" /> {sortAsc ? "A→Z" : "Z→A"}
        </button>
        {filterClass && (
          <>
            <button onClick={handlePromote} className="flex items-center gap-1 px-3 py-2 rounded-lg border border-primary/50 text-primary font-body text-sm hover:bg-primary/10 transition-colors">
              <ChevronUp className="w-4 h-4" /> Promote Batch
            </button>
            <button onClick={handleDeleteBatch} className="flex items-center gap-1 px-3 py-2 rounded-lg border border-destructive/50 text-destructive font-body text-sm hover:bg-destructive/10 transition-colors">
              <Trash2 className="w-4 h-4" /> Delete Batch
            </button>
          </>
        )}
      </div>

      <div className="rounded-xl border border-border bg-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ROLL NO</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">NAME</th>
              <th className="text-left px-6 py-4 font-display text-xs tracking-widest text-muted-foreground hidden sm:table-cell">CLASS</th>
              <th className="text-right px-6 py-4 font-display text-xs tracking-widest text-muted-foreground">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="text-center py-8 font-body text-muted-foreground">No students found</td></tr>
            )}
            {filtered.map(s => (
              <tr key={s.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4 font-body text-primary font-semibold">{s.roll_number}</td>
                <td className="px-6 py-4 font-body text-foreground">{s.name}</td>
                <td className="px-6 py-4 font-body text-muted-foreground hidden sm:table-cell">{s.class_level}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEdit(s)} className="text-muted-foreground hover:text-primary mr-3 transition-colors"><Pencil className="w-4 h-4 inline" /></button>
                  <button onClick={() => handleDelete(s.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HodStudents;
