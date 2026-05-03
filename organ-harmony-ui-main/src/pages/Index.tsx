import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { HeartPulse, Users, Boxes, CheckCircle2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const Dashboard = () => {
  const [recent, setRecent] = useState<any[]>([]);
  const [stats, setStats] = useState({ donors: 0, recipients: 0, organs: 0, allocations: 0 });

  useEffect(() => {
    fetch(`${API_BASE_URL}/stats`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Error fetching stats:", err));

    fetch(`${API_BASE_URL}/allocations`)
      .then(res => res.json())
      .then(data => {
        const mappedData = data.map((r: any) => ({
          id: `ALC-${r.Allocation_ID}`,
          organ: r.Organ_Type || 'Unknown',
          recipient: r.Recipient_Name || 'Unknown',
          score: r.Priority_Score || 0,
          date: new Date(r.Allocation_Date).toISOString().split('T')[0],
          status: "Success"
        }));
        setRecent(mappedData);
      })
      .catch(err => console.error("Error fetching allocations:", err));
  }, []);
  return (
    <AppLayout title="Dashboard" subtitle="Real-time overview of allocation activity">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Donors" value={stats.donors.toString()} delta="Live" icon={HeartPulse} accent="from-primary to-primary-glow" />
        <StatCard label="Active Recipients" value={stats.recipients.toString()} delta="Live" icon={Users} accent="from-accent to-primary" />
        <StatCard label="Available Organs" value={stats.organs.toString()} delta="Live" icon={Boxes} accent="from-warning to-primary" />
        <StatCard label="Successful Allocations" value={stats.allocations.toString()} delta="Live" icon={CheckCircle2} accent="from-success to-primary" />
      </div>

      <section className="glass-card mt-6 p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Recent Allocations</h2>
            <p className="text-sm text-muted-foreground">Latest organ allocation outcomes</p>
          </div>
          <button className="text-xs text-primary hover:underline">View all</button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead>Allocation ID</TableHead>
                <TableHead>Organ Type</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Priority Score</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((r) => (
                <TableRow key={r.id} className="border-border/40">
                  <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                  <TableCell className="font-medium">{r.organ}</TableCell>
                  <TableCell>{r.recipient}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${r.score}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{r.score}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{r.date}</TableCell>
                  <TableCell>
                    <StatusBadge variant={r.status === "Success" ? "success" : "destructive"}>{r.status}</StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </AppLayout>
  );
};

export default Dashboard;
