import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, User as UserIcon } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { useNavigate } from "react-router-dom";

export default function Profile() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate("/");
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="max-w-2xl mx-auto">
                    <Card className="glass-card">
                        <CardHeader>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                                    <UserIcon className="w-8 h-8 text-muted-foreground" />
                                </div>
                                <div>
                                    <CardTitle className="text-2xl">Your Profile</CardTitle>
                                    <CardDescription>Manage your account settings</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Full Name</Label>
                                <div className="p-3 rounded-md bg-secondary/50 border border-border">
                                    {user?.name || "Not set"}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Email</Label>
                                <div className="p-3 rounded-md bg-secondary/50 border border-border">
                                    {user?.email}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <Button
                                    variant="destructive"
                                    className="w-full sm:w-auto"
                                    onClick={handleSignOut}
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Sign Out
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
