import { useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Shield, Zap, Globe, Mail, Save, Key, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useAdminSettings, useAdminUpdateSettings } from "@/hooks/useAdmin";
import ContentModerationPanel from "@/components/ContentModerationPanel";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function AdminSettings() {
  const { data: settings } = useAdminSettings();
  const updateSettings = useAdminUpdateSettings();

  const [formData, setFormData] = useState({
    platform_name: settings?.platform_name || "SUMMON",
    platform_description: settings?.platform_description || "AI-powered code building platform",
    max_free_builds_per_day: settings?.max_free_builds_per_day || 20,
    credit_conversion_rate: settings?.credit_conversion_rate || 0.01,
    platform_fee_percentage: settings?.platform_fee_percentage || 20,
    maintenance_mode: settings?.maintenance_mode || false,
    registration_enabled: settings?.registration_enabled || true,
    auto_approve_devs: settings?.auto_approve_devs || false,
    content_moderation_enabled: settings?.content_moderation_enabled || true,
    email_notifications_enabled: settings?.email_notifications_enabled || true,
    support_email: settings?.support_email || "support@summon.build",
    terms_url: settings?.terms_url || "/terms",
    privacy_url: settings?.privacy_url || "/privacy",
    stripe_webhook_secret: settings?.stripe_webhook_secret || "",
    anthropic_api_key: settings?.anthropic_api_key || "",
    resend_api_key: settings?.resend_api_key || "",
  });

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async (section: string) => {
    try {
      await updateSettings.mutateAsync({ section, data: formData });
      toast.success("Settings updated successfully");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="p-4 md:p-10 max-w-[1000px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div className="flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-accent" />
          <div>
            <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Platform Settings</h1>
            <p className="text-muted-foreground text-sm mt-1">Configure platform behavior and integrations.</p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="moderation">Moderation</TabsTrigger>
          <TabsTrigger value="integrations">APIs</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Platform Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="platform_name">Platform Name</Label>
                  <Input
                    id="platform_name"
                    value={formData.platform_name}
                    onChange={(e) => handleInputChange("platform_name", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="platform_description">Description</Label>
                  <Textarea
                    id="platform_description"
                    value={formData.platform_description}
                    onChange={(e) => handleInputChange("platform_description", e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support_email">Support Email</Label>
                  <Input
                    id="support_email"
                    type="email"
                    value={formData.support_email}
                    onChange={(e) => handleInputChange("support_email", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="terms_url">Terms URL</Label>
                    <Input
                      id="terms_url"
                      value={formData.terms_url}
                      onChange={(e) => handleInputChange("terms_url", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="privacy_url">Privacy URL</Label>
                    <Input
                      id="privacy_url"
                      value={formData.privacy_url}
                      onChange={(e) => handleInputChange("privacy_url", e.target.value)}
                    />
                  </div>
                </div>
                <Button onClick={() => handleSave("general")} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save General Settings
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="maintenance_mode">Maintenance Mode</Label>
                    <p className="text-sm text-muted-foreground">Temporarily disable platform access</p>
                  </div>
                  <Switch
                    id="maintenance_mode"
                    checked={formData.maintenance_mode}
                    onCheckedChange={(checked) => handleInputChange("maintenance_mode", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="registration_enabled">User Registration</Label>
                    <p className="text-sm text-muted-foreground">Allow new users to sign up</p>
                  </div>
                  <Switch
                    id="registration_enabled"
                    checked={formData.registration_enabled}
                    onCheckedChange={(checked) => handleInputChange("registration_enabled", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email_notifications_enabled">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Send system emails to users</p>
                  </div>
                  <Switch
                    id="email_notifications_enabled"
                    checked={formData.email_notifications_enabled}
                    onCheckedChange={(checked) => handleInputChange("email_notifications_enabled", checked)}
                  />
                </div>
                <Button onClick={() => handleSave("controls")} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save Platform Controls
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="billing">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Credit System
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="max_free_builds_per_day">Free Builds Per Day</Label>
                    <Input
                      id="max_free_builds_per_day"
                      type="number"
                      value={formData.max_free_builds_per_day}
                      onChange={(e) => handleInputChange("max_free_builds_per_day", parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="credit_conversion_rate">Credit to USD Rate</Label>
                    <Input
                      id="credit_conversion_rate"
                      type="number"
                      step="0.001"
                      value={formData.credit_conversion_rate}
                      onChange={(e) => handleInputChange("credit_conversion_rate", parseFloat(e.target.value))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="platform_fee_percentage">Platform Fee (%)</Label>
                  <Input
                    id="platform_fee_percentage"
                    type="number"
                    min="0"
                    max="50"
                    value={formData.platform_fee_percentage}
                    onChange={(e) => handleInputChange("platform_fee_percentage", parseInt(e.target.value))}
                  />
                  <p className="text-xs text-muted-foreground">Percentage taken from developer earnings</p>
                </div>
                <Button onClick={() => handleSave("billing")} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save Billing Settings
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="security">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Content Moderation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="content_moderation_enabled">Content Moderation</Label>
                    <p className="text-sm text-muted-foreground">Automatically flag inappropriate content</p>
                  </div>
                  <Switch
                    id="content_moderation_enabled"
                    checked={formData.content_moderation_enabled}
                    onCheckedChange={(checked) => handleInputChange("content_moderation_enabled", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto_approve_devs">Auto-approve Developers</Label>
                    <p className="text-sm text-muted-foreground">Skip manual developer verification</p>
                  </div>
                  <Switch
                    id="auto_approve_devs"
                    checked={formData.auto_approve_devs}
                    onCheckedChange={(checked) => handleInputChange("auto_approve_devs", checked)}
                  />
                </div>
                <Button onClick={() => handleSave("security")} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="moderation">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1}>
            <ContentModerationPanel />
          </motion.div>
        </TabsContent>

        <TabsContent value="integrations">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  API Keys & Integrations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="anthropic_api_key">Anthropic API Key</Label>
                  <Input
                    id="anthropic_api_key"
                    type="password"
                    value={formData.anthropic_api_key}
                    onChange={(e) => handleInputChange("anthropic_api_key", e.target.value)}
                    placeholder="sk-..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resend_api_key">Resend API Key</Label>
                  <Input
                    id="resend_api_key"
                    type="password"
                    value={formData.resend_api_key}
                    onChange={(e) => handleInputChange("resend_api_key", e.target.value)}
                    placeholder="re_..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stripe_webhook_secret">Stripe Webhook Secret</Label>
                  <Input
                    id="stripe_webhook_secret"
                    type="password"
                    value={formData.stripe_webhook_secret}
                    onChange={(e) => handleInputChange("stripe_webhook_secret", e.target.value)}
                    placeholder="whsec_..."
                  />
                </div>
                <Button onClick={() => handleSave("integrations")} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save API Settings
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="advanced">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Advanced Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-yellow-800 mb-2">
                    <Shield className="w-4 h-4" />
                    <span className="font-semibold">Warning</span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Advanced settings can affect platform functionality. Only modify if you understand the implications.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <Button variant="outline" className="w-full">
                    <Database className="w-4 h-4 mr-2" />
                    Database Migrations
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Zap className="w-4 h-4 mr-2" />
                    Clear Cache
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Mail className="w-4 h-4 mr-2" />
                    Test Email Integration
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}