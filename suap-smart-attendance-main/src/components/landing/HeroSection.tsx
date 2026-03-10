import { motion } from "framer-motion";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      {/* Overlay */}
      <div className="absolute inset-0 gradient-hero bg-noise opacity-90" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 text-center px-4"
      >
        <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-widest text-primary text-glow mb-4">
          SUAP
        </h1>
        <p className="font-display text-lg sm:text-xl md:text-2xl tracking-[0.3em] text-foreground/80 mb-2">
          Student Universal Attendance Portal
        </p>
        <p className="font-body text-base sm:text-lg text-muted-foreground tracking-widest mb-10">
          Secure · Intelligent · Contactless
        </p>
        <motion.a
          href="#services"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="inline-block font-display text-sm tracking-widest px-8 py-3 rounded-md bg-primary text-primary-foreground hover:shadow-[0_0_25px_hsl(170_80%_45%/0.4)] transition-all duration-300"
        >
          GET STARTED
        </motion.a>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
