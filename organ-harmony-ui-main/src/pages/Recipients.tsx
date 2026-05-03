import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users } from "lucide-react";
import { toast } from "sonner";

const urgencyVariant = (u: string): "destructive" | "warning" | "info" =>
  u === "High" ? "destructive" : u === "Medium" ? "warning" : "info";

const Recipients = () => {
  const [recipients, setRecipients] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [urgencyLevel, setUrgencyLevel] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchRecipients = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/recipients`);
      const data = await res.json();
      setRecipients(data);
    } catch (err) {
      console.error("Error fetching recipients:", err);
    }
  };

  useEffect(() => {
    fetchRecipients();
  }, []);

  const handleSave = async () => {
    if (!name || !age || !bloodGroup || !urgencyLevel) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/recipients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age: parseInt(age),
          blood_group: bloodGroup,
          urgency_level: urgencyLevel
        })
      });
      if (res.ok) {
        toast.success("Recipient saved successfully");
        setName("");
        setAge("");
        setBloodGroup("");
        setUrgencyLevel("");
        fetchRecipients();
      } else {
        toast.error("Failed to save recipient");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Recipient Management" subtitle="Manage and prioritize organ recipients">
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="glass-card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-primary">
              <Users className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Add Recipient</h2>
              <p className="text-xs text-muted-foreground">Enroll a new patient</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Patient name" className="bg-secondary/50" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Age</Label>
                <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="45" className="bg-secondary/50" />
              </div>
              <div className="space-y-1.5">
                <Label>Blood Group</Label>
                <Select value={bloodGroup} onValueChange={setBloodGroup}>
                  <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Urgency Level</Label>
              <Select value={urgencyLevel} onValueChange={setUrgencyLevel}>
                <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Select urgency" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button disabled={loading} onClick={handleSave} className="w-full bg-gradient-to-r from-accent to-primary text-primary-foreground hover:opacity-90">
              {loading ? "Saving..." : "Save Recipient"}
            </Button>
          </div>
        </section>

        <section className="glass-card p-6 lg:col-span-3">
          <h2 className="mb-5 text-base font-semibold">Recipient List</h2>
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Recipient ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Blood Group</TableHead>
                <TableHead>Urgency</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recipients.map(r => (
                <TableRow key={r.Recipient_ID} className="border-border/40">
                  <TableCell className="font-mono text-xs text-muted-foreground">RCP-{r.Recipient_ID}</TableCell>
                  <TableCell className="font-medium">{r.Name}</TableCell>
                  <TableCell>{r.Age}</TableCell>
                  <TableCell><span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs">{r.Blood_Group}</span></TableCell>
                  <TableCell><StatusBadge variant={urgencyVariant(r.Urgency_Level)}>{r.Urgency_Level}</StatusBadge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </AppLayout>
  );
};

export default Recipients;
