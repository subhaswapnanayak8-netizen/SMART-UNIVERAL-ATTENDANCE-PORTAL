import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50 bg-noise">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* About */}
          <div>
            <h4 className="font-display text-sm tracking-widest text-primary mb-4">ABOUT US</h4>
            <p className="font-body text-sm text-muted-foreground leading-relaxed">
              SUAP is a next-generation smart attendance management system built for colleges in Odisha.
              Paperless, secure, and lightning fast.
            </p>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-display text-sm tracking-widest text-primary mb-4">FEATURES</h4>
            <ul className="space-y-2 font-body text-sm text-muted-foreground">
              <li>Contactless Check-in</li>
              <li>Smart Dashboards</li>
              <li>Real-Time Analytics</li>
              <li>Mobile Responsive</li>
              <li>Secure Access</li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm tracking-widest text-primary mb-4">QUICK LINKS</h4>
            <ul className="space-y-2 font-body text-sm">
              <li><a href="/hod/login" className="text-muted-foreground hover:text-primary transition-colors">HOD Login</a></li>
              <li><a href="/teacher/login" className="text-muted-foreground hover:text-primary transition-colors">Teacher Login</a></li>
              <li><a href="/student/login" className="text-muted-foreground hover:text-primary transition-colors">Student Login</a></li>
              <li><a href="#services" className="text-muted-foreground hover:text-primary transition-colors">Features</a></li>
              <li><a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">Help & Support</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-display text-sm tracking-widest text-primary mb-4">HELP & SUPPORT</h4>
            <div className="font-body text-sm text-muted-foreground space-y-3">
              <p><strong className="text-foreground/70">HOD/Admin:</strong> Add teachers → view dashboard → generate reports</p>
              <p><strong className="text-foreground/70">Teachers:</strong> Login → select class → view attendance</p>
              <p><strong className="text-foreground/70">Students:</strong> Login → mark attendance → check history</p>
              <div className="pt-2 border-t border-border">
                <p>Email: suap5008@gmail.com</p>
                <p>Phone: +91-XXXXX-XXXXX</p>
                <p>Hours: 10 AM – 5 PM (Mon–Fri)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="font-body text-sm text-muted-foreground">
            © 2026 SUAP – Student Universal Attendance Portal
          </p>
          <p className="font-body text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-destructive fill-destructive" /> by Sruti & Jyotsna
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
