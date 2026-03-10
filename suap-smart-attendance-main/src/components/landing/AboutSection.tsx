import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const coreFeatures = [
  "Contactless Check-in – Geolocation + IP verification",
  "Daily One-Time System – No proxy attendance",
  "Role-Based Dashboards – HOD, Teacher, Student",
  "Real-Time Analytics – Attendance graphs and reports",
  "Mobile-First Design – Works on phone, tablet, laptop",
];

const AboutSection = () => {
  return (
    <section id="about" className="py-24 gradient-section bg-noise">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-6 tracking-wider"
        >
          ABOUT SUAP
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-body text-lg text-center text-muted-foreground mb-12 leading-relaxed"
        >
          Smart Universal Attendance Portal — Odisha colleges ke liye next-generation attendance revolution.
        </motion.p>

        <div className="space-y-4 mb-12">
          {coreFeatures.map((feature, i) => (
            <motion.div
              key={feature}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-card/50 transition-colors"
            >
              <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <span className="font-body text-lg text-foreground/80">{feature}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center rounded-xl border border-border bg-card p-8"
        >
          <p className="font-body text-lg text-muted-foreground mb-2">
            <span className="text-primary font-semibold">Paperless. Secure. Lightning fast.</span>
          </p>
          <p className="font-display text-sm tracking-widest text-foreground/60">
            Transforming college attendance — one click at a time.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
