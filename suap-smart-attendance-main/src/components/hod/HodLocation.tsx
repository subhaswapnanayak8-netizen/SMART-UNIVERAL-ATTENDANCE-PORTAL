import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MapPin, Save } from "lucide-react";

const HodLocation = ({ hodId }: { hodId: string }) => {
  const [form, setForm] = useState({ latitude: "", longitude: "", radius: "200" });
  const [existing, setExisting] = useState(false);

  useEffect(() => { load(); }, [hodId]);

  const load = async () => {
    const { data } = await supabase.from("location_config").select("*").eq("hod_id", hodId).maybeSingle();
    if (data) {
      setForm({ latitude: String(data.latitude), longitude: String(data.longitude), radius: String(data.radius_meters) });
      setExisting(true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    const rad = parseFloat(form.radius);
    if (isNaN(lat) || isNaN(lng) || isNaN(rad)) { toast.error("Invalid values"); return; }

    if (existing) {
      await supabase.from("location_config").update({ latitude: lat, longitude: lng, radius_meters: rad }).eq("hod_id", hodId);
    } else {
      await supabase.from("location_config").insert({ hod_id: hodId, latitude: lat, longitude: lng, radius_meters: rad });
      setExisting(true);
    }
    toast.success("Location config saved");
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm({ ...form, latitude: String(pos.coords.latitude), longitude: String(pos.coords.longitude) });
        toast.success("Location detected");
      },
      () => toast.error("Could not get location")
    );
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-foreground tracking-wider mb-6">LOCATION CONFIGURATION</h2>
      <div className="rounded-xl border border-border bg-card p-8 max-w-lg">
        <div className="flex items-center gap-3 mb-6">
          <MapPin className="w-6 h-6 text-primary" />
          <p className="font-body text-muted-foreground">Set campus coordinates. Students can only mark attendance within this radius.</p>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">LATITUDE</label>
              <input type="text" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            </div>
            <div>
              <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">LONGITUDE</label>
              <input type="text" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            </div>
          </div>
          <div>
            <label className="font-display text-xs tracking-widest text-muted-foreground mb-1 block">RADIUS (METERS)</label>
            <input type="text" value={form.radius} onChange={e => setForm({ ...form, radius: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground font-body placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="flex items-center gap-2 font-display text-xs tracking-widest px-6 py-3 rounded-lg bg-primary text-primary-foreground transition-all">
              <Save className="w-4 h-4" /> SAVE
            </button>
            <button type="button" onClick={getCurrentLocation}
              className="flex items-center gap-2 font-display text-xs tracking-widest px-6 py-3 rounded-lg border border-primary/50 text-primary hover:bg-primary/10 transition-all">
              <MapPin className="w-4 h-4" /> DETECT LOCATION
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HodLocation;
