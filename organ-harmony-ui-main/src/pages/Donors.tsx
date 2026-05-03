import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

const Donors = () => {
  const [donors, setDonors] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [contact, setContact] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchDonors = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/donors`);
      const data = await res.json();
      setDonors(data);
    } catch (err) {
      console.error("Error fetching donors:", err);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  const handleSave = async () => {
    if (!name || !age || !bloodGroup || !contact) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/donors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age: parseInt(age),
          blood_group: bloodGroup,
          contact_details: contact,
          donation_status: isActive ? "Active" : "Inactive"
        })
      });
      if (res.ok) {
        toast.success("Donor saved successfully");
        setName("");
        setAge("");
        setBloodGroup("");
        setContact("");
        setIsActive(true);
        fetchDonors();
      } else {
        toast.error("Failed to save donor");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Donor Management" subtitle="Register and manage organ donors">
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="glass-card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
              <UserPlus className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Register Donor</h2>
              <p className="text-xs text-muted-foreground">Add a new donor record</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className="bg-secondary/50" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="32" className="bg-secondary/50" />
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
              <Label htmlFor="contact">Contact Details</Label>
              <Input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+1 555 0100 / email" className="bg-secondary/50" />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 p-3">
              <div>
                <p className="text-sm font-medium">Donation Status</p>
                <p className="text-xs text-muted-foreground">Active donors are eligible for matching</p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
            <Button disabled={loading} onClick={handleSave} className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90">
              {loading ? "Saving..." : "Save Donor"}
            </Button>
          </div>
        </section>

        <section className="glass-card p-6 lg:col-span-3">
          <h2 className="mb-5 text-base font-semibold">Donor Registry</h2>
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Donor ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Blood Group</TableHead>
                <TableHead>Contact Details</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donors.map(d => (
                <TableRow key={d.Donor_ID} className="border-border/40">
                  <TableCell className="font-mono text-xs text-muted-foreground">DNR-{d.Donor_ID}</TableCell>
                  <TableCell className="font-medium">{d.Name}</TableCell>
                  <TableCell>{d.Age}</TableCell>
                  <TableCell><span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs">{d.Blood_Group}</span></TableCell>
                  <TableCell className="text-muted-foreground text-xs">{d.Contact_Details}</TableCell>
                  <TableCell>
                    <StatusBadge variant={d.Donation_Status === "Active" ? "success" : "muted"}>{d.Donation_Status}</StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </AppLayout>
  );
};

export default Donors;
