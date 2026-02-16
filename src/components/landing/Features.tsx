import { motion } from "framer-motion";
import { 
  Mic, 
  Brain, 
  BarChart3, 
  Video, 
  MessageSquare, 
  Shield,
  Zap,
  Target
} from "lucide-react";

const features = [
  {
    icon: Mic,
    title: "Voice-Based Interviews",
    description: "Natural voice interaction with AI that understands context and responds like a real interviewer.",
    gradient: "from-primary to-cyan-400",
  },
  {
    icon: Brain,
    title: "Adaptive Difficulty",
    description: "Questions dynamically adjust based on your performance, ensuring optimal challenge level.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: BarChart3,
    title: "Detailed Analytics",
    description: "Comprehensive scoring across communication, technical skills, and problem-solving.",
    gradient: "from-accent to-orange-400",
  },
  {
    icon: Video,
    title: "Video Recording",
    description: "Review your body language and presentation with recorded sessions and AI insights.",
    gradient: "from-green-500 to-emerald-400",
  },
  {
    icon: MessageSquare,
    title: "Real-Time Feedback",
    description: "Get instant suggestions on how to improve your answers during practice sessions.",
    gradient: "from-blue-500 to-indigo-400",
  },
  {
    icon: Shield,
    title: "Unbiased Evaluation",
    description: "Fair, consistent assessment based solely on your skills and responses.",
    gradient: "from-red-500 to-rose-400",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export function Features() {
  return (
    <section id="features" className="py-24 relative">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4"
          >
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Powerful Features</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            Everything You Need to{" "}
            <span className="gradient-text">Succeed</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-lg"
          >
            Our AI-powered platform provides all the tools you need to prepare 
            for any interview with confidence.
          </motion.p>
        </div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group glass-card p-6 hover:border-primary/30 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} p-0.5 mb-4`}>
                <div className="w-full h-full rounded-xl bg-card flex items-center justify-center group-hover:bg-transparent transition-colors duration-300">
                  <feature.icon className="w-6 h-6 text-foreground group-hover:text-primary-foreground transition-colors duration-300" />
                </div>
              </div>
              
              <h3 className="font-display text-lg font-semibold mb-2">
                {feature.title}
              </h3>
              
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24 glass-card p-8 md:p-12"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: "50K+", label: "Interviews Conducted" },
              { value: "92%", label: "Success Rate" },
              { value: "4.9/5", label: "User Rating" },
              { value: "100+", label: "Companies Covered" },
            ].map((stat, index) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl md:text-4xl font-bold gradient-text mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
