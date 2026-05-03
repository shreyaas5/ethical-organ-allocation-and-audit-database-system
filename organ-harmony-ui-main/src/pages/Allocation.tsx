import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { Sparkles, CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface Result {
  recipient: string;
  recipientId: string;
  score: number;
  compatibility: string;
  status: "Success" | "Failed";
}

const Allocation = () => {
  const [organ, setOrgan] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const run = async () => {
    if (!organ) return;
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch(`${API_BASE_URL}/allocate/${organ}`, {
        method: "POST"
      });
      const data = await response.json();
      
      if (data.status === "Success") {
        setResult({
          recipient: data.recipient_name,
          recipientId: `RCP-${data.recipient_id}`,
          score: data.score,
          compatibility: "Match Found",
          status: "Success",
        });
      } else {
        setResult({
          recipient: "—",
          recipientId: "—",
          score: 0,
          compatibility: data.message,
          status: "Failed",
        });
      }
    } catch (error) {
      setResult({
        recipient: "—",
        recipientId: "—",
        score: 0,
        compatibility: "Error connecting to backend",
        status: "Failed",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Allocation Panel" subtitle="Run ethical organ-recipient matching">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="relative overflow-hidden rounded-2xl border border-primary/30 p-8 shadow-[0_0_40px_hsl(var(--primary)/0.15)]" style={{ background: "var(--gradient-card)" }}>
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-[0_0_24px_hsl(var(--primary)/0.5)]">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Run Allocation</h2>
                <p className="text-xs text-muted-foreground">Algorithm-driven ethical matching</p>
              </div>
            </div>
            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label>Select Organ Type</Label>
                <Select value={organ} onValueChange={setOrgan}>
                  <SelectTrigger className="h-11 bg-secondary/50"><SelectValue placeholder="Choose organ..." /></SelectTrigger>
                  <SelectContent>
                    {["Kidney","Liver","Heart","Lung","Cornea","Pancreas"].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={run} disabled={!organ || loading} className="h-11 w-full bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_0_24px_hsl(var(--primary)/0.4)] hover:opacity-90">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Matching…</> : <><Sparkles className="mr-2 h-4 w-4" />Run Allocation</>}
              </Button>
              <p className="text-xs text-muted-foreground">Allocation considers urgency, compatibility, waiting time, and ethical fairness criteria.</p>
            </div>
          </div>
        </section>

        <section className="glass-card p-8">
          <h2 className="mb-6 text-lg font-semibold">Result</h2>
          {!result && !loading && (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/60 text-center">
              <Sparkles className="mb-3 h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Run an allocation to see results</p>
            </div>
          )}
          {loading && (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {result && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Selected Recipient" value={result.recipient} />
                <Field label="Recipient ID" value={result.recipientId} mono />
              </div>
              <Field label="Priority Score" value={String(result.score)} bar={result.score} />
              <Field label="Compatibility" value={result.compatibility} />
              <div className={`flex items-center justify-between rounded-xl border p-4 ${result.status === "Success" ? "border-success/40 bg-success/10" : "border-destructive/40 bg-destructive/10"}`}>
                <div className="flex items-center gap-3">
                  {result.status === "Success" ? <CheckCircle2 className="h-6 w-6 text-success" /> : <XCircle className="h-6 w-6 text-destructive" />}
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">Final Status</p>
                    <p className="text-base font-semibold">{result.status}</p>
                  </div>
                </div>
                <StatusBadge variant={result.status === "Success" ? "success" : "destructive"}>{result.status}</StatusBadge>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

const Field = ({ label, value, mono, bar }: { label: string; value: string; mono?: boolean; bar?: number }) => (
  <div className="rounded-xl border border-border/60 bg-secondary/30 p-3">
    <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
    <p className={`mt-1 text-sm font-medium ${mono ? "font-mono" : ""}`}>{value}</p>
    {bar !== undefined && (
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${bar}%` }} />
      </div>
    )}
  </div>
);

export default Allocation;
