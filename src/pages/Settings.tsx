import { Navbar } from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/components/theme-provider";
import { Bell, Eye, Palette, Lock } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

const Settings = () => {
    const { setTheme, theme } = useTheme();
    const { user } = useAuth();
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [sessionNotifications, setSessionNotifications] = useState(true);
    const [profileVisibility, setProfileVisibility] = useState(false);
    const [twoFactor, setTwoFactor] = useState(false);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Header */}
                    <div className="space-y-3">
                        <h1 className="text-4xl font-bold font-display">Settings</h1>
                        <p className="text-muted-foreground text-lg">Manage your account preferences and security.</p>
                    </div>

                    <Tabs defaultValue="account" className="w-full">
                        <TabsList className="grid w-full grid-cols-4 bg-secondary/50 border border-white/10">
                            <TabsTrigger value="account" className="gap-2">
                                <Eye className="w-4 h-4" />
                                <span className="hidden sm:inline">Account</span>
                            </TabsTrigger>
                            <TabsTrigger value="notifications" className="gap-2">
                                <Bell className="w-4 h-4" />
                                <span className="hidden sm:inline">Notifications</span>
                            </TabsTrigger>
                            <TabsTrigger value="appearance" className="gap-2">
                                <Palette className="w-4 h-4" />
                                <span className="hidden sm:inline">Appearance</span>
                            </TabsTrigger>
                            <TabsTrigger value="privacy" className="gap-2">
                                <Lock className="w-4 h-4" />
                                <span className="hidden sm:inline">Privacy</span>
                            </TabsTrigger>
                        </TabsList>

                        {/* Account Tab */}
                        <TabsContent value="account" className="space-y-6 mt-8">
                            <Card className="border border-white/10 bg-card/50 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle className="flex items-center gap-2">
                                        <Eye className="w-5 h-5 text-primary" />
                                        Account Information
                                    </CardTitle>
                                    <CardDescription>View and manage your account details.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Full Name</Label>
                                            <div className="p-3 rounded-lg bg-secondary/30 border border-white/5 text-foreground">
                                                {user?.name || "Not set"}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Email Address</Label>
                                            <div className="p-3 rounded-lg bg-secondary/30 border border-white/5 text-foreground">
                                                {user?.email}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border border-white/10 bg-card/50 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle>Privacy Settings</CardTitle>
                                    <CardDescription>Control how your profile is visible to others.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <Label className="text-base font-medium cursor-pointer">Profile Visibility</Label>
                                            <p className="text-sm text-muted-foreground">Make your profile public to recruiters.</p>
                                        </div>
                                        <Switch
                                            checked={profileVisibility}
                                            onCheckedChange={setProfileVisibility}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border border-white/10 bg-card/50 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle>Security</CardTitle>
                                    <CardDescription>Manage your security settings.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <Label className="text-base font-medium cursor-pointer">Two-Factor Authentication</Label>
                                            <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                                        </div>
                                        <Switch
                                            checked={twoFactor}
                                            onCheckedChange={setTwoFactor}
                                        />
                                    </div>
                                    <Button variant="outline" className="w-full mt-4">
                                        Change Password
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card className="border border-destructive/30 bg-destructive/5 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle className="text-destructive">Danger Zone</CardTitle>
                                    <CardDescription>Irreversible actions</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button variant="destructive" className="w-full sm:w-auto">
                                        Delete Account
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Notifications Tab */}
                        <TabsContent value="notifications" className="space-y-6 mt-8">
                            <Card className="border border-white/10 bg-card/50 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle className="flex items-center gap-2">
                                        <Bell className="w-5 h-5 text-primary" />
                                        Notification Preferences
                                    </CardTitle>
                                    <CardDescription>Choose how you want to be notified.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <Label className="text-base font-medium cursor-pointer">Email Notifications</Label>
                                            <p className="text-sm text-muted-foreground">Receive updates about your interviews and progress.</p>
                                        </div>
                                        <Switch
                                            checked={emailNotifications}
                                            onCheckedChange={setEmailNotifications}
                                            defaultChecked
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <Label className="text-base font-medium cursor-pointer">Session Alerts</Label>
                                            <p className="text-sm text-muted-foreground">Get notified when new interview sessions are available.</p>
                                        </div>
                                        <Switch
                                            checked={sessionNotifications}
                                            onCheckedChange={setSessionNotifications}
                                            defaultChecked
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <Label className="text-base font-medium cursor-pointer">Weekly Summary</Label>
                                            <p className="text-sm text-muted-foreground">Get a summary of your weekly performance.</p>
                                        </div>
                                        <Switch defaultChecked />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Appearance Tab */}
                        <TabsContent value="appearance" className="space-y-6 mt-8">
                            <Card className="border border-white/10 bg-card/50 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle className="flex items-center gap-2">
                                        <Palette className="w-5 h-5 text-primary" />
                                        Theme Settings
                                    </CardTitle>
                                    <CardDescription>Customize the look and feel of the application.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <Label className="text-base font-medium cursor-pointer">Dark Mode</Label>
                                            <p className="text-sm text-muted-foreground">Toggle between light and dark theme.</p>
                                        </div>
                                        <Switch
                                            checked={theme === "dark"}
                                            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 mt-6 p-4 rounded-lg border border-white/5 bg-secondary/20">
                                        <div className="text-center">
                                            <div className="w-12 h-12 rounded-lg bg-white border-2 border-foreground mx-auto mb-2"></div>
                                            <p className="text-xs font-medium">Light</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="w-12 h-12 rounded-lg bg-slate-800 border-2 border-primary mx-auto mb-2"></div>
                                            <p className="text-xs font-medium">Dark</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-slate-200 to-slate-800 border-2 border-muted-foreground mx-auto mb-2"></div>
                                            <p className="text-xs font-medium">Auto</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Privacy Tab */}
                        <TabsContent value="privacy" className="space-y-6 mt-8">
                            <Card className="border border-white/10 bg-card/50 backdrop-blur-sm">
                                <CardHeader className="space-y-2">
                                    <CardTitle className="flex items-center gap-2">
                                        <Lock className="w-5 h-5 text-primary" />
                                        Privacy & Security
                                    </CardTitle>
                                    <CardDescription>Manage your data privacy settings.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-4 text-sm text-muted-foreground">
                                        <p>
                                            Your data is encrypted and stored securely. We never share your personal information with third parties without your consent.
                                        </p>
                                        <div className="space-y-2 text-xs">
                                            <p className="font-semibold text-foreground">What we collect:</p>
                                            <ul className="list-disc pl-5 space-y-1">
                                                <li>Name and email address</li>
                                                <li>Interview performance data</li>
                                                <li>Learning progress metrics</li>
                                                <li>Usage analytics</li>
                                            </ul>
                                        </div>
                                        <div className="pt-4 border-t border-white/10">
                                            <Button variant="outline">
                                                Download My Data
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
};

export default Settings;
