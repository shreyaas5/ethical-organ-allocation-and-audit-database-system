import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter } from "lucide-react";

const AuditLogs = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch(`${API_BASE_URL}/logs`)
      .then(res => res.json())
      .then(data => {
        const mappedLogs = data.map((l: any) => ({
          id: `LOG-${l.Log_ID}`,
          alloc: `ALC-${l.Allocation_ID}`,
          action: l.Action_Type,
          ts: new Date(l.Timestamp).toLocaleString(),
          outcome: l.Outcome,
          remarks: l.Remarks
        }));
        setLogs(mappedLogs);
      })
      .catch(err => console.error("Error fetching logs:", err));
  }, []);

  const filtered = logs.filter(l => {
    const matchQ = !q || [l.id, l.alloc, l.action, l.remarks].some(v => v.toLowerCase().includes(q.toLowerCase()));
    const matchF = filter === "all" || l.outcome.toLowerCase() === filter;
    return matchQ && matchF;
  });

  return (
    <AppLayout title="Audit Logs" subtitle="Full traceability of allocation actions">
      <section className="glass-card p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search logs by ID, action or remarks…" className="h-10 bg-secondary/50 pl-9" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="h-10 w-40 bg-secondary/50"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Outcomes</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failure">Failure</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Log ID</TableHead>
                <TableHead>Allocation ID</TableHead>
                <TableHead>Action Type</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(l => (
                <TableRow key={l.id} className="border-border/40">
                  <TableCell className="font-mono text-xs text-muted-foreground">{l.id}</TableCell>
                  <TableCell className="font-mono text-xs">{l.alloc}</TableCell>
                  <TableCell className="font-medium">{l.action}</TableCell>
                  <TableCell className="text-muted-foreground">{l.ts}</TableCell>
                  <TableCell><StatusBadge variant={l.outcome === "Success" ? "success" : "destructive"}>{l.outcome}</StatusBadge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{l.remarks}</TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">No logs match your filters</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </AppLayout>
  );
};

export default AuditLogs;
