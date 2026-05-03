import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { API_BASE_URL } from "@/api";

import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Boxes } from "lucide-react";
import { toast } from "sonner";

const Organs = () => {
  const [organs, setOrgans] = useState<any[]>([]);
  const [donors, setDonors] = useState<any[]>([]);
  
  const [donorId, setDonorId] = useState("");
  const [organType, setOrganType] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [organsRes, donorsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/organs`),
        fetch(`${API_BASE_URL}/donors`)
      ]);
      setOrgans(await organsRes.json());
      setDonors(await donorsRes.json());
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!donorId || !organType) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/organs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organ_type: organType,
          donor_id: parseInt(donorId),
          availability_status: isAvailable ? "Available" : "Allocated"
        })
      });
      if (res.ok) {
        toast.success("Organ registered successfully");
        setDonorId("");
        setOrganType("");
        setIsAvailable(true);
        fetchData();
      } else {
        toast.error("Failed to register organ");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Organ Management" subtitle="Inventory of available and allocated organs">
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="glass-card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-warning to-primary">
              <Boxes className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Register Organ</h2>
              <p className="text-xs text-muted-foreground">Add a newly donated organ</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Select Donor</Label>
              <Select value={donorId} onValueChange={setDonorId}>
                <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Choose donor" /></SelectTrigger>
                <SelectContent>
                  {donors.map(d => (
                    <SelectItem key={d.Donor_ID} value={d.Donor_ID.toString()}>
                      DNR-{d.Donor_ID} - {d.Name} ({d.Blood_Group})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-1.5">
              <Label>Organ Type</Label>
              <Select value={organType} onValueChange={setOrganType}>
                <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {["Kidney","Liver","Heart","Lung","Cornea","Pancreas"].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 p-3">
              <div>
                <p className="text-sm font-medium">Availability Status</p>
                <p className="text-xs text-muted-foreground">Is the organ ready for allocation?</p>
              </div>
              <Switch checked={isAvailable} onCheckedChange={setIsAvailable} />
            </div>
            
            <Button disabled={loading} onClick={handleSave} className="w-full bg-gradient-to-r from-warning to-primary text-primary-foreground hover:opacity-90">
              {loading ? "Saving..." : "Register Organ"}
            </Button>
          </div>
        </section>

        <section className="glass-card p-6 lg:col-span-3">
          <h2 className="mb-5 text-base font-semibold">Organ Inventory</h2>
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Organ ID</TableHead>
                <TableHead>Organ Type</TableHead>
                <TableHead>Donor ID</TableHead>
                <TableHead>Availability</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {organs.map(o => (
                <TableRow key={o.Organ_ID} className="border-border/40">
                  <TableCell className="font-mono text-xs text-muted-foreground">ORG-{o.Organ_ID}</TableCell>
                  <TableCell className="font-medium">{o.Organ_Type}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">DNR-{o.Donor_ID}</TableCell>
                  <TableCell><StatusBadge variant={o.Availability_Status === "Available" ? "success" : "info"}>{o.Availability_Status}</StatusBadge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </AppLayout>
  );
};

export default Organs;
