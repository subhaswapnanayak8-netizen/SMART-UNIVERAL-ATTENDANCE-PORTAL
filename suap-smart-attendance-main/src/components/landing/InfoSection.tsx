import { motion } from "framer-motion";
import { MapPin, Wifi, BarChart3, FileCheck } from "lucide-react";

const features = [
  { icon: FileCheck, text: "Contactless Attendance" },
  { icon: MapPin, text: "Geolocation Verification" },
  { icon: Wifi, text: "IP Verification" },
  { icon: BarChart3, text: "Smart Dashboards" },
];

const InfoSection = () => {
  return (
    <section className="py-24 bg-noise">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Left – icon grid */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            {features.map((f, i) => (
              <motion.div
                key={f.text}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-lg border border-border bg-card p-6 flex flex-col items-center text-center gap-3 hover:border-primary/40 transition-colors"
              >
                <f.icon className="w-8 h-8 text-primary" />
                <span className="font-body text-sm text-muted-foreground">{f.text}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* Right – text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-6 tracking-wide">
              Why SUAP?
            </h3>
            <p className="font-body text-lg text-muted-foreground leading-relaxed mb-4">
              SUAP is a next-generation paperless attendance system built for colleges in Odisha.
              Powered by geolocation and IP verification, it eliminates proxy attendance and ensures
              secure, contactless check-ins.
            </p>
            <p className="font-body text-lg text-muted-foreground leading-relaxed">
              Role-based dashboards for HODs, Teachers, and Students provide real-time analytics,
              smart reports, and a seamless mobile-first experience.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default InfoSection;
