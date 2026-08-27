import { useState } from "react";
import { motion } from "framer-motion";
import { Users, FolderKanban, Shield, Activity, Zap, TrendingUp, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminStats } from "@/hooks/useAdmin";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

// Mock recent activity data
const recentActivity = [
  { id: 1, type: 'user_signup', user: 'john@example.com', time: '2 minutes ago' },
  { id: 2, type: 'project_created', user: 'sarah@example.com', project: 'React Dashboard', time: '5 minutes ago' },
  { id: 3, type: 'developer_joined', user: 'dev@example.com', time: '12 minutes ago' },
  { id: 4, type: 'build_completed', user: 'mike@example.com', project: 'Vue SPA', time: '15 minutes ago' },
];

const chartData = [
  { name: 'Mon', users: 65, builds: 28 },
  { name: 'Tue', users: 59, builds: 35 },
  { name: 'Wed', users: 80, builds: 42 },
  { name: 'Thu', users: 81, builds: 38 },
  { name: 'Fri', users: 96, builds: 52 },
  { name: 'Sat', users: 55, builds: 31 },
  { name: 'Sun', users: 40, builds: 23 },
];

export default function AdminOverview() {
  const { data: stats } = useAdminStats();

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="mb-6 md:mb-10">
        <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Admin Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform health and key metrics at a glance.</p>
      </motion.div>

      {/* Key Stats */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-10">
        {[
          { label: "Total Users", value: stats?.totalUsers ?? "-", icon: Users, change: "+12%" },
          { label: "Active Projects", value: stats?.totalProjects ?? "-", icon: FolderKanban, change: "+8%" },
          { label: "Devs Online", value: stats?.developersOnline ?? "-", icon: Activity, change: "+3%" },
          { label: "Total Credits", value: stats?.totalCredits?.toLocaleString() ?? "-", icon: Zap, change: "+18%" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              <stat.icon className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-pixel font-bold">{stat.value}</div>
              <p className="text-xs text-emerald-500">{stat.change} from last week</p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Charts and Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Activity Chart */}
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Weekly Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="hsl(var(--accent))" strokeWidth={2} name="New Users" />
                  <Line type="monotone" dataKey="builds" stroke="hsl(var(--primary))" strokeWidth={2} name="Builds" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div initial="hidden" animate="visible" variants={fade} custom={3}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {activity.type === 'user_signup' && `${activity.user} signed up`}
                        {activity.type === 'project_created' && `${activity.user} created "${activity.project}"`}
                        {activity.type === 'developer_joined' && `${activity.user} joined as developer`}
                        {activity.type === 'build_completed' && `${activity.user} completed "${activity.project}"`}
                      </p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={4} className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="p-4 rounded-lg border border-border hover:bg-secondary transition-colors text-left">
                <Users className="w-5 h-5 text-accent mb-2" />
                <div className="font-medium text-sm">Manage Users</div>
                <div className="text-xs text-muted-foreground">View all users</div>
              </button>
              <button className="p-4 rounded-lg border border-border hover:bg-secondary transition-colors text-left">
                <FolderKanban className="w-5 h-5 text-accent mb-2" />
                <div className="font-medium text-sm">Review Projects</div>
                <div className="text-xs text-muted-foreground">Moderate content</div>
              </button>
              <button className="p-4 rounded-lg border border-border hover:bg-secondary transition-colors text-left">
                <Activity className="w-5 h-5 text-accent mb-2" />
                <div className="font-medium text-sm">System Health</div>
                <div className="text-xs text-muted-foreground">Check status</div>
              </button>
              <button className="p-4 rounded-lg border border-border hover:bg-secondary transition-colors text-left">
                <Calendar className="w-5 h-5 text-accent mb-2" />
                <div className="font-medium text-sm">View Analytics</div>
                <div className="text-xs text-muted-foreground">Detailed reports</div>
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}