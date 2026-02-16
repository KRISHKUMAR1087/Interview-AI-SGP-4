import { Navbar } from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/components/theme-provider";

const Settings = () => {
    const { setTheme, theme } = useTheme();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div>
                        <h1 className="text-3xl font-bold font-display">Settings</h1>
                        <p className="text-muted-foreground">Manage your account preferences and application settings.</p>
                    </div>

                    <Tabs defaultValue="account" className="w-full">
                        <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
                            <TabsTrigger value="account">Account</TabsTrigger>
                            <TabsTrigger value="notifications">Notifications</TabsTrigger>
                            <TabsTrigger value="appearance">Appearance</TabsTrigger>
                            <TabsTrigger value="privacy">Privacy</TabsTrigger>
                        </TabsList>

                        <TabsContent value="account" className="space-y-4 mt-6">
                            <Card className="border-white/10 bg-card/50">
                                <CardHeader>
                                    <CardTitle>Account Information</CardTitle>
                                    <CardDescription>Update your personal details.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border rounded-lg border-white/10">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Profile Visibility</Label>
                                            <div className="text-sm text-muted-foreground">Make your profile public to recruiters.</div>
                                        </div>
                                        <Switch />
                                    </div>
                                    <Button variant="outline">Update Email</Button>
                                    <Button variant="destructive" className="ml-2">Delete Account</Button>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="notifications" className="space-y-4 mt-6">
                            <Card className="border-white/10 bg-card/50">
                                <CardHeader>
                                    <CardTitle>Notifications</CardTitle>
                                    <CardDescription>Choose what you want to be notified about.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border rounded-lg border-white/10">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Email Notifications</Label>
                                            <div className="text-sm text-muted-foreground">Receive daily summaries of your activity.</div>
                                        </div>
                                        <Switch defaultChecked />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="appearance" className="space-y-4 mt-6">
                            <Card className="border-white/10 bg-card/50">
                                <CardHeader>
                                    <CardTitle>Appearance</CardTitle>
                                    <CardDescription>Customize the look and feel.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border rounded-lg border-white/10">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Dark Mode</Label>
                                            <div className="text-sm text-muted-foreground">Toggle dark mode on or off.</div>
                                        </div>
                                        <Switch
                                            checked={theme === "dark"}
                                            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="privacy" className="space-y-4 mt-6">
                            <Card className="border-white/10 bg-card/50">
                                <CardHeader>
                                    <CardTitle>Privacy</CardTitle>
                                    <CardDescription>Manage your data privacy settings.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">Privacy settings content goes here.</p>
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
