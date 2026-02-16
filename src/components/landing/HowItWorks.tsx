import { motion } from "framer-motion";
import { Settings, Mic, BarChart3, Trophy, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const steps = [
  {
    step: "01",
    icon: Settings,
    title: "Set Up Your Profile",
    description: "Choose your target role, industry, and interview type. Our AI tailors questions specifically for you.",
  },
  {
    step: "02",
    icon: Mic,
    title: "Start Your Interview",
    description: "Engage in a realistic voice-based interview with our AI. Answer questions naturally as you would in a real interview.",
  },
  {
    step: "03",
    icon: BarChart3,
    title: "Get Instant Feedback",
    description: "Receive detailed analysis of your responses including communication clarity, technical accuracy, and areas for improvement.",
  },
  {
    step: "04",
    icon: Trophy,
    title: "Track Progress",
    description: "Monitor your improvement over time with comprehensive analytics and personalized recommendations.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            How It <span className="gradient-text">Works</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg"
          >
            Get interview-ready in four simple steps. Our AI guides you 
            through the entire process.
          </motion.p>
        </div>

        {/* Steps */}
        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Connection Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-6 top-20 w-0.5 h-16 bg-gradient-to-b from-primary to-transparent hidden md:block" />
              )}

              <div className="flex gap-6 mb-8 md:mb-16">
                {/* Step Number & Icon */}
                <div className="flex-shrink-0">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center glow">
                      <step.icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                      {step.step}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-grow glass-card p-6 hover:border-primary/30 transition-all duration-300">
                  <h3 className="font-display text-xl font-semibold mb-2">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-8"
        >
          <Link to="/interview/setup">
            <Button variant="hero" size="xl">
              Start Your First Interview
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
