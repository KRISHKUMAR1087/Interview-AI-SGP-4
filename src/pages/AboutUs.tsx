import { motion } from "framer-motion";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Users, Target, Zap, Shield, Globe, Award, Github, Linkedin } from "lucide-react";

const AboutUs = () => {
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
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5,
            },
        },
    };

    const features = [
        {
            icon: <Users className="w-6 h-6 text-primary" />,
            title: "Expert Team",
            description: "Founded by industry experts in AI and recruitment.",
        },
        {
            icon: <Target className="w-6 h-6 text-primary" />,
            title: "Targeted Practice",
            description: "Tailored interview scenarios for every role and level.",
        },
        {
            icon: <Zap className="w-6 h-6 text-primary" />,
            title: "Real-time Feedback",
            description: "Instant AI analysis of your answers and body language.",
        },
        {
            icon: <Shield className="w-6 h-6 text-primary" />,
            title: "Privacy First",
            description: "Your data is secure and never shared without permission.",
        },
    ];

    const team = [
        {
            name: "Harshil Desai",
            color: "from-blue-400 to-cyan-400",
            image: "/Image/Harshil.jpg",
            github: "https://github.com/harshildesai",
            linkedin: "https://linkedin.com/in/harshildesai"
        },
        {
            name: "Krish Darji",
            color: "from-purple-400 to-pink-400",
            image: "/Image/Krish.jpeg",
            github: "https://github.com/krishdarji",
            linkedin: "https://linkedin.com/in/krishdarji"
        },
        {
            name: "Ashiti Agath",
            color: "from-orange-400 to-red-400",
            github: "#",
            linkedin: "#"
        },
        {
            name: "Jensi Ghori",
            color: "from-green-400 to-emerald-400",
            github: "#",
            linkedin: "#"
        }
    ];

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />

            <main className="pt-24 pb-16">
                {/* Hero Section */}
                <section className="container mx-auto px-6 md:px-12 lg:px-24 mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center max-w-3xl mx-auto"
                    >
                        <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-400 to-cyan-400">
                            Revolutionizing Interview Preparation
                        </h1>
                        <p className="text-xl text-muted-foreground mb-8">
                            We're on a mission to democratize career success by providing top-tier interview coaching to everyone, everywhere.
                        </p>
                    </motion.div>
                </section>

                {/* Mission Section */}
                <section className="container mx-auto px-6 md:px-12 lg:px-24 mb-24">
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid md:grid-cols-2 gap-12 items-center"
                    >
                        <motion.div variants={itemVariants}>
                            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
                            <p className="text-muted-foreground mb-4">
                                Getting your dream job shouldn't depend on who you know or how much you can pay for a coach. We believe that with the right preparation, anyone can ace their interview.
                            </p>
                            <p className="text-muted-foreground mb-6">
                                AI Interview Pro leverages cutting-edge artificial intelligence to simulate real-world interview environments, offering personalized feedback that helps you improve fast.
                            </p>
                            <div className="flex gap-4">
                                <div className="flex bg-secondary/30 p-4 rounded-xl items-center gap-3">
                                    <Globe className="w-8 h-8 text-primary" />
                                    <div>
                                        <h4 className="font-bold">Global Reach</h4>
                                        <p className="text-xs text-muted-foreground">Helping candidates worldwide</p>
                                    </div>
                                </div>
                                <div className="flex bg-secondary/30 p-4 rounded-xl items-center gap-3">
                                    <Award className="w-8 h-8 text-primary" />
                                    <div>
                                        <h4 className="font-bold">Award Winning</h4>
                                        <p className="text-xs text-muted-foreground">Recognized for innovation</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            variants={itemVariants}
                            className="relative bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-2xl p-1"
                        >
                            <div className="bg-background rounded-xl p-8 h-full border border-white/10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
                                <h3 className="text-2xl font-bold mb-6 z-10 relative">Why We Started</h3>
                                <p className="text-muted-foreground z-10 relative">
                                    We saw too many talented candidates failing interviews due to nerves or lack of structured practice. Traditional mock interviews were expensive and hard to schedule. We knew there had to be a better way.
                                </p>
                                <div className="mt-8 grid grid-cols-2 gap-4 z-10 relative">
                                    <div className="bg-secondary/50 p-4 rounded-lg text-center">
                                        <span className="block text-3xl font-bold text-primary">10k+</span>
                                        <span className="text-xs text-muted-foreground">Interviews Practiced</span>
                                    </div>
                                    <div className="bg-secondary/50 p-4 rounded-lg text-center">
                                        <span className="block text-3xl font-bold text-primary">95%</span>
                                        <span className="text-xs text-muted-foreground">Success Rate</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </section>

                {/* Features Grid */}
                <section className="container mx-auto px-6 md:px-12 lg:px-24 mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold mb-4">What Sets Us Apart</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            We combine advanced technology with human-centric design to create the most effective interview preparation platform.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                className="p-6 rounded-xl bg-secondary/20 border border-white/5 hover:border-primary/20 transition-colors"
                            >
                                <div className="bg-background w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-primary shadow-lg shadow-primary/10">
                                    {feature.icon}
                                </div>
                                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                                <p className="text-muted-foreground text-sm">{feature.description}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </section>


                {/* Team Section */}
                <section className="container mx-auto px-6 md:px-12 lg:px-24 mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold mb-4">Meet Our Team</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            The passionate individuals behind AI Interview Pro, dedicated to your success.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                        {team.map((member, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                className="group relative bg-secondary/20 border border-white/5 rounded-xl p-6 text-center hover:border-primary/20 transition-all hover:-translate-y-1"
                            >
                                {member.image ? (
                                    <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-2 border-primary/20">
                                        <img
                                            src={member.image}
                                            alt={member.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div className={`w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br ${member.color} p-[2px]`}>
                                        <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
                                            <Users className="w-10 h-10 text-muted-foreground opacity-50" />
                                        </div>
                                    </div>
                                )}
                                <h3 className="font-bold text-lg mb-3">{member.name}</h3>
                                <div className="flex justify-center gap-4">
                                    <a href={member.github} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                        <Github className="w-5 h-5" />
                                    </a>
                                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                        <Linkedin className="w-5 h-5" />
                                    </a>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </section>

                {/* CTA Section */}
                <section className="container mx-auto px-6 md:px-12 lg:px-24">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="bg-gradient-to-r from-primary/20 to-purple-500/20 border border-white/10 rounded-2xl p-12 text-center relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm" />
                        <div className="relative z-10">
                            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Master Your Interview?</h2>
                            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                                Join thousands of successful candidates who have used AI Interview Pro to land their dream jobs.
                            </p>
                            <Link to="/interview-practice">
                                <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
                                    Get Started for Free
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default AboutUs;
