import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Workflow, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";


const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-10%] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[140px]" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-primary/5 blur-[160px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--gold)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--gold)) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      {/* Top brand bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
        <Logo />


        <nav className="hidden items-center gap-8 md:flex">
          <button
            onClick={() => navigate("/intelligence")}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Intelligence
          </button>
          <button
            onClick={() => navigate("/valuator")}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Valuator
          </button>
          <button
            onClick={() => navigate("/transition")}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Transition Hub
          </button>
        </nav>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex min-h-[calc(100vh-88px)] flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em] text-primary"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Insurance M&A Intelligence
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="max-w-4xl font-heading text-4xl font-bold leading-[1.1] tracking-tight text-foreground md:text-6xl lg:text-7xl"
        >
          Maximum Intelligence.
          <br />
          <span className="gold-text">Xcelerated Outcomes.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-7 max-w-2xl text-base leading-relaxed text-excerpt md:text-lg"
        >
          AI-powered intelligence platform for Insurance M&A — deep deal insights,
          strategic analysis, and seamless post-deal transition execution.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <Button
            size="lg"
            onClick={() => navigate("/intelligence")}
            className="gold-gradient h-12 gap-2 px-8 text-base font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-[1.03]"
          >
            Explore Intelligence
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigate("/transition")}
            className="h-12 gap-2 border-primary/40 px-8 text-base font-semibold text-foreground transition-colors hover:bg-primary/10"
          >
            <Workflow className="h-4 w-4" />
            Enter Transition Hub
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-16 text-xs uppercase tracking-[0.2em] text-muted-foreground"
        >
          Curated deals · AI analysis · Valuation · Transition execution
        </motion.p>
      </main>
    </div>
  );
};

export default Landing;
