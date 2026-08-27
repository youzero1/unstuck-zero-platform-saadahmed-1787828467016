import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Users, TrendingUp, Activity, Calendar, Download, ShieldCheck, Target, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminAnalytics } from "@/hooks/useAdmin";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartBarChart, Bar } from "recharts";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function AdminAnalytics() {
  const [dateRange, setDateRange] = useState("7d");
  const { data: analytics } = useAdminAnalytics(dateRange);
  const fundraising = analytics?.fundraising || {};
  const octoberTargets = [
    { label: "Dev applicants", current: fundraising.devApplicants || 0, conservative: 500, aggressive: 1000 },
    { label: "Vetted developers", current: fundraising.vettedDevelopers || 0, conservative: 100, aggressive: 200 },
    { label: "Certified active devs", current: fundraising.certifiedActiveDevs || 0, conservative: 25, aggressive: 50 },
    { label: "User pre-signups", current: fundraising.userWaitlist || 0, conservative: 1000, aggressive: 3000 },
    { label: "Plugin/MCP leads", current: fundraising.pluginWaitlist || 0, conservative: 100, aggressive: 250 },
    { label: "Completed test sessions", current: fundraising.completedSessions || 0, conservative: 100, aggressive: 250 },
    { label: "Paid intent credits", current: fundraising.paidIntent || 0, conservative: 10000, aggressive: 50000, prefix: "$" },
  ];

  const redTeamRisks = [
    "Developer applications are vanity unless we can show review status, assessment evidence, and availability.",
    "Waitlist signups are weak unless segmented into buyers, plugin/MCP partners, developers, and agencies.",
    "Test sessions must include outcomes, ratings, response time, and proof of completion, not just total count.",
    "Paid intent beats applause. Prepaid credits, pilots, or LOIs matter more than social excitement.",
  ];

  const exportData = () => {
    if (!analytics) return;
    const csv = Object.entries(analytics.overview || {})
      .map(([key, value]) => `${key},${value}`)
      .join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summon-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div className="flex items-center gap-3">
          <BarChart className="w-6 h-6 text-accent" />
          <div>
            <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground text-sm mt-1">Platform insights and growth metrics.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportData} className="text-xs">
            <Download className="w-3 h-3 mr-1" /> Export
          </Button>
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-1 rounded-lg bg-secondary border border-border text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </motion.div>

      <Tabs defaultValue="fundraising" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="fundraising">October</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="fundraising">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Dev Applicants", value: fundraising.devApplicants || 0, icon: Users },
                { label: "Vetted Devs", value: fundraising.vettedDevelopers || 0, icon: ShieldCheck },
                { label: "Pre-signups", value: (fundraising.userWaitlist || 0) + (fundraising.pluginWaitlist || 0), icon: Target },
                { label: "Test Sessions", value: fundraising.completedSessions || 0, icon: Activity },
              ].map((metric) => (
                <Card key={metric.label}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
                    <metric.icon className="h-4 w-4 text-accent" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-pixel font-bold">{metric.value.toLocaleString()}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">October Fundraising Targets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {octoberTargets.map((target) => {
                  const pct = Math.min(100, Math.round((target.current / target.conservative) * 100));
                  return (
                    <div key={target.label} className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium">{target.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {target.prefix || ""}{target.current.toLocaleString()} / {target.prefix || ""}{target.conservative.toLocaleString()} conservative / {target.prefix || ""}{target.aggressive.toLocaleString()} aggressive
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary">
                        <div className="h-2 rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Fundraising Story</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>By October, the credible story is supply selected, demand segmented, sessions completed, and paid intent visible.</p>
                  <p>The strongest line is: developers have applied, a smaller group has been vetted, real users have summoned help, and completed sessions show satisfaction and repeat intent.</p>
                  <p>Plugin/MCP demand should be measured as its own funnel because it is a product expansion path, not a developer application requirement.</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-accent" />
                    Red Team
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {redTeamRisks.map((risk) => (
                    <div key={risk} className="rounded-lg border border-border bg-secondary/30 p-3 text-sm text-muted-foreground">
                      {risk}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="overview">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Signups", value: analytics?.overview?.totalSignups || 0, change: "+12%", icon: Users },
              { label: "Active Users", value: analytics?.overview?.activeUsers || 0, change: "+8%", icon: Activity },
              { label: "Build Success Rate", value: `${analytics?.overview?.buildSuccessRate || 0}%`, change: "+3%", icon: TrendingUp },
              { label: "Avg Session Time", value: `${analytics?.overview?.avgSessionTime || 0}m`, change: "+5%", icon: Calendar },
            ].map((metric) => (
              <Card key={metric.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
                  <metric.icon className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-pixel font-bold">{metric.value}</div>
                  <p className="text-xs text-emerald-500">{metric.change} from last period</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={fade} custom={2} className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Daily Signups</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={analytics?.dailySignups || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="signups" stroke="hsl(var(--accent))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Popular Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <RechartBarChart data={analytics?.popularTemplates || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="uses" fill="hsl(var(--accent))" />
                  </RechartBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="users">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.userGrowth || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="total" stroke="hsl(var(--accent))" strokeWidth={2} />
                    <Line type="monotone" dataKey="active" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>User Retention</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(analytics?.retention || []).map((period: any) => (
                      <div key={period.period} className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{period.period}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-secondary rounded-full h-2">
                            <div 
                              className="bg-accent h-2 rounded-full transition-all duration-300"
                              style={{ width: `${period.rate}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{period.rate}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>User Roles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(analytics?.userRoles || []).map((role: any) => (
                      <div key={role.role} className="flex items-center justify-between">
                        <span className="text-sm capitalize">{role.role}</span>
                        <span className="text-sm font-medium">{role.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="revenue">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-muted-foreground">Monthly Recurring Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-pixel font-bold">${analytics?.revenue?.mrr || 0}</div>
                  <p className="text-xs text-emerald-500">+18% from last month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-muted-foreground">Average Revenue Per User</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-pixel font-bold">${analytics?.revenue?.arpu || 0}</div>
                  <p className="text-xs text-emerald-500">+5% from last month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-muted-foreground">Churn Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-pixel font-bold">{analytics?.revenue?.churnRate || 0}%</div>
                  <p className="text-xs text-red-500">-2% from last month</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.revenueChart || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(var(--accent))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="engagement">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Feature Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <RechartBarChart data={analytics?.featureUsage || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="feature" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="uses" fill="hsl(var(--accent))" />
                    </RechartBarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Build Success Rate by Template</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(analytics?.buildSuccess || []).map((template: any) => (
                      <div key={template.name} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{template.name}</span>
                          <span className="text-sm font-medium">{template.rate}%</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full transition-all duration-300"
                            style={{ width: `${template.rate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
