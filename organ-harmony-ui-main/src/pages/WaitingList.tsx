import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock } from "lucide-react";
import { toast } from "sonner";

const tier = (d: number) => d > 120 ? "text-destructive" : d > 60 ? "text-warning" : "text-success";

const WaitingList = () => {
  const [list, setList] = useState<any[]>([]);
  const [recipients, setRecipients] = useState<any[]>([]);

  const [recipientId, setRecipientId] = useState("");
  const [organType, setOrganType] = useState("");
  const [waitingTime, setWaitingTime] = useState("0");
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [listRes, recRes] = await Promise.all([
        fetch(`${API_BASE_URL}/waiting_list`),
        fetch(`${API_BASE_URL}/recipients`)
      ]);
      setList(await listRes.json());
      setRecipients(await recRes.json());
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!recipientId || !organType || !waitingTime) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/waiting_list`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient_id: parseInt(recipientId),
          organ_type: organType,
          waiting_time: parseInt(waitingTime)
        })
      });
      if (res.ok) {
        toast.success("Added to waiting list successfully");
        setRecipientId("");
        setOrganType("");
        setWaitingTime("0");
        fetchData();
      } else {
        toast.error("Failed to add to waiting list");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Waiting List" subtitle="Recipients awaiting organ allocation">
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="glass-card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-warning to-primary">
              <Clock className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Assign to Queue</h2>
              <p className="text-xs text-muted-foreground">Add patient to waitlist</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Select Recipient</Label>
              <Select value={recipientId} onValueChange={setRecipientId}>
                <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Choose patient" /></SelectTrigger>
                <SelectContent>
                  {recipients.map(r => (
                    <SelectItem key={r.Recipient_ID} value={r.Recipient_ID.toString()}>
                      RCP-{r.Recipient_ID} - {r.Name} (Urgency: {r.Urgency_Level})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-1.5">
              <Label>Required Organ Type</Label>
              <Select value={organType} onValueChange={setOrganType}>
                <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Select organ" /></SelectTrigger>
                <SelectContent>
                  {["Kidney","Liver","Heart","Lung","Cornea","Pancreas"].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Initial Waiting Time (Days)</Label>
              <Input type="number" value={waitingTime} onChange={(e) => setWaitingTime(e.target.value)} placeholder="0" className="bg-secondary/50" />
            </div>
            
            <Button disabled={loading} onClick={handleSave} className="w-full bg-gradient-to-r from-warning to-primary text-primary-foreground hover:opacity-90">
              {loading ? "Saving..." : "Add to Waiting List"}
            </Button>
          </div>
        </section>

        <section className="glass-card p-6 lg:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-semibold">Active Queue</h2>
            <p className="text-xs text-muted-foreground">Sorted by waiting time</p>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>List ID</TableHead>
                <TableHead>Recipient ID</TableHead>
                <TableHead>Organ Type</TableHead>
                <TableHead>Waiting Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map(w => (
                <TableRow key={w.List_ID} className="border-border/40">
                  <TableCell className="font-mono text-xs text-muted-foreground">WL-{w.List_ID}</TableCell>
                  <TableCell className="font-mono text-xs">RCP-{w.Recipient_ID}</TableCell>
                  <TableCell className="font-medium">{w.Organ_Type}</TableCell>
                  <TableCell><span className={`font-semibold ${tier(w.Waiting_Time)}`}>{w.Waiting_Time} days</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </AppLayout>
  );
};

export default WaitingList;
