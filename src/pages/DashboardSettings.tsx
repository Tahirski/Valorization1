import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { User, Bell, Shield, Sliders } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserData } from "@/hooks/useUserData";
import { toast } from "sonner";

const DashboardSettings = () => {
  const { user } = useAuth();
  const { userData, updateUserData } = useUserData();
  const [isUpdating, setIsUpdating] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    organization: ""
  });

  const [notifications, setNotifications] = useState({
    productionAlerts: userData.settings.notifications,
    sensorWarnings: true,
    weeklyReports: false,
    revenueMilestones: true
  });

  const [systemSettings, setSystemSettings] = useState({
    temperatureThreshold: 400,
    gasEmissionLimit: 100,
    autoOptimization: true
  });

  const handleProfileUpdate = async () => {
    setIsUpdating(true);
    try {
      // In a real app, this would update the user profile via API
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNotificationUpdate = (key: string, value: boolean) => {
    const updatedNotifications = { ...notifications, [key]: value };
    setNotifications(updatedNotifications);
    updateUserData({
      settings: {
        ...userData.settings,
        notifications: value
      }
    });
    toast.success("Notification settings updated");
  };

  const handleSystemUpdate = async () => {
    setIsUpdating(true);
    try {
      // Store system settings separately since they're not part of UserSettings interface
      localStorage.setItem('harvestCycle_systemSettings', JSON.stringify(systemSettings));
      toast.success("System settings updated");
    } catch (error) {
      toast.error("Failed to update system settings");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account and system preferences.</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4" /> Profile</CardTitle>
            <CardDescription>Update your personal information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input 
                  value={profileData.name} 
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  value={profileData.email} 
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Organization</Label>
              <Input 
                value={profileData.organization} 
                onChange={(e) => setProfileData({...profileData, organization: e.target.value})}
                placeholder="Your organization"
              />
            </div>
            <Button onClick={handleProfileUpdate} disabled={isUpdating}>
              {isUpdating ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Bell className="h-4 w-4" /> Notifications</CardTitle>
            <CardDescription>Configure alert preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "productionAlerts", label: "Production alerts", desc: "Get notified when a batch completes" },
              { key: "sensorWarnings", label: "Sensor warnings", desc: "Alert when readings are out of range" },
              { key: "weeklyReports", label: "Weekly reports", desc: "Receive weekly summary via email" },
              { key: "revenueMilestones", label: "Revenue milestones", desc: "Celebrate when you hit revenue goals" },
            ].map((n) => (
              <div key={n.key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{n.label}</p>
                  <p className="text-xs text-muted-foreground">{n.desc}</p>
                </div>
                <Switch 
                  checked={notifications[n.key as keyof typeof notifications]} 
                  onCheckedChange={(checked) => handleNotificationUpdate(n.key, checked)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Sliders className="h-4 w-4" /> System</CardTitle>
            <CardDescription>Configure system parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Temperature Threshold (°C)</Label>
                <Input 
                  type="number" 
                  value={systemSettings.temperatureThreshold}
                  onChange={(e) => setSystemSettings({...systemSettings, temperatureThreshold: parseInt(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <Label>Gas Emission Limit (ppm)</Label>
                <Input 
                  type="number" 
                  value={systemSettings.gasEmissionLimit}
                  onChange={(e) => setSystemSettings({...systemSettings, gasEmissionLimit: parseInt(e.target.value)})}
                />
              </div>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Auto-optimization</p>
                <p className="text-xs text-muted-foreground">Let AI adjust production parameters automatically</p>
              </div>
              <Switch 
                checked={systemSettings.autoOptimization}
                onCheckedChange={(checked) => setSystemSettings({...systemSettings, autoOptimization: checked})}
              />
            </div>
            <Button onClick={handleSystemUpdate} disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Update Settings"}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-destructive/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-destructive"><Shield className="h-4 w-4" /> Danger Zone</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Reset all sensor data</p>
                <p className="text-xs text-muted-foreground">This will clear all historical readings</p>
              </div>
              <Button variant="destructive" size="sm">Reset</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DashboardSettings;
