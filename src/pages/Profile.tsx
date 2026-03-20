import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, Mail, Shuffle } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const AVATAR_STYLES = ["avataaars", "adventurer", "bottts", "croodles", "lorelei", "notionists-neutral", "personas", "thumbs"];

export default function Profile() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const [avatarStyle, setAvatarStyle] = useState<string>("avataaars");
    const [avatarSeed, setAvatarSeed] = useState<string>("");

    useEffect(() => {
        // Load avatar preference from localStorage
        const savedStyle = localStorage.getItem("avatarStyle") || "avataaars";
        const savedSeed = localStorage.getItem("avatarSeed") || user?.email || "default";
        setAvatarStyle(savedStyle);
        setAvatarSeed(savedSeed);
    }, [user?.email]);

    const handleStyleChange = (style: string) => {
        setAvatarStyle(style);
        localStorage.setItem("avatarStyle", style);
    };

    const handleRegenerateAvatar = () => {
        const randomSeed = Math.random().toString(36).substring(2, 11);
        setAvatarSeed(randomSeed);
        localStorage.setItem("avatarSeed", randomSeed);
    };

    const getAvatarUrl = () => {
        return `https://api.dicebear.com/7.x/${avatarStyle}/svg?seed=${avatarSeed}`;
    };

    const handleSignOut = async () => {
        await signOut();
        navigate("/");
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-32 pb-12">
                <div className="max-w-md mx-auto">
                    <Card className="glass-card border border-white/10 overflow-hidden">
                        {/* Profile Header with Avatar */}
                        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 p-8 flex flex-col items-center justify-center">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="relative group cursor-pointer">
                                        <img
                                            src={getAvatarUrl()}
                                            alt={user?.name}
                                            className="w-32 h-32 rounded-full border-4 border-primary/30 group-hover:border-primary/60 transition-all duration-300 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                            <Shuffle className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="center" className="w-56">
                                    <DropdownMenuLabel>Avatar Style</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {AVATAR_STYLES.map((style) => (
                                        <DropdownMenuItem
                                            key={style}
                                            onClick={() => handleStyleChange(style)}
                                            className={`cursor-pointer ${avatarStyle === style ? "bg-primary/20" : ""}`}
                                        >
                                            <div className="flex items-center gap-3 w-full">
                                                <img
                                                    src={`https://api.dicebear.com/7.x/${style}/svg?seed=${avatarSeed}`}
                                                    alt={style}
                                                    className="w-6 h-6 rounded-full"
                                                />
                                                <span className="capitalize">{style}</span>
                                                {avatarStyle === style && <span className="ml-auto text-primary">✓</span>}
                                            </div>
                                        </DropdownMenuItem>
                                    ))}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleRegenerateAvatar} className="cursor-pointer">
                                        <Shuffle className="w-4 h-4 mr-2" />
                                        Generate New
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <p className="text-xs text-muted-foreground mt-4 text-center">Click avatar to change style</p>
                        </div>

                        {/* Profile Content */}
                        <CardContent className="pt-8 pb-6 px-8 space-y-8">
                            {/* Name Section */}
                            <div className="text-center space-y-2">
                                <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Full Name</p>
                                <h2 className="text-3xl font-bold text-foreground">{user?.name || "Not set"}</h2>
                            </div>

                            {/* Email Section */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <Mail className="w-5 h-5 text-primary/60" />
                                    <div className="flex-1">
                                        <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Email Address</p>
                                        <p className="text-sm text-foreground break-all">{user?.email}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>

                        {/* Footer */}
                        <div className="border-t border-white/5 px-8 py-6 flex justify-center">
                            <Button
                                variant="outline"
                                className="gap-2 hover:bg-destructive/10 hover:text-destructive border-destructive/20"
                                onClick={handleSignOut}
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
