import { motion } from "framer-motion";
import { ShieldCheck, GraduationCap, UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

const cards = [
  {
    title: "HOD / Admin",
    icon: ShieldCheck,
    description: "Manage Teachers, Students & Attendance Analytics",
    route: "/hod/login",
  },
  {
    title: "Teachers",
    icon: GraduationCap,
    description: "Track Class Attendance and Student Reports",
    route: "/teacher/login",
  },
  {
    title: "Students",
    icon: UserCheck,
    description: "Mark Attendance & View Personal Records",
    route: "/student/login",
  },
];

const ServicesSection = () => {
  const navigate = useNavigate();

  return (
    <section id="services" className="py-24 gradient-section bg-noise">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-16 tracking-wider"
        >
          OUR SERVICES
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative rounded-xl border border-border bg-card p-8 text-center cursor-pointer hover:border-primary/50 hover:box-glow transition-all duration-300"
              onClick={() => navigate(card.route)}
            >
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <card.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-3 tracking-wide">
                {card.title}
              </h3>
              <p className="font-body text-base text-muted-foreground mb-6 leading-relaxed">
                {card.description}
              </p>
              <span className="inline-block font-display text-xs tracking-widest px-6 py-2 rounded-md border border-primary/50 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                ACCESS PORTAL
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
