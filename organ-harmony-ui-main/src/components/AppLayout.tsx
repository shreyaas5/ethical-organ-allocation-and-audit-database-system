import { ReactNode } from "react";
import { Bell, Search } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function AppLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle?: string }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl md:px-6">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <div className="hidden md:flex flex-col">
              <h1 className="text-sm font-semibold tracking-tight">{title}</h1>
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search…" className="h-9 w-64 rounded-xl border-border/60 bg-secondary/50 pl-9 text-sm" />
              </div>

              <div className="group relative">
                <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border/60 bg-secondary/50 text-muted-foreground transition hover:text-foreground">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                </button>
                <div className="absolute right-0 top-full mt-2 hidden w-80 rounded-xl border border-border/60 bg-background/95 p-4 shadow-xl backdrop-blur-xl group-hover:block">
                  <h3 className="mb-3 text-sm font-semibold">Notifications</h3>
                  <div className="space-y-3">
                    <div className="flex gap-3 text-sm">
                      <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      <div>
                        <p className="font-medium">New Organ Match Found</p>
                        <p className="text-xs text-muted-foreground">Kidney matched with RCP-002</p>
                      </div>
                    </div>
                    <div className="flex gap-3 text-sm">
                      <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                      <div>
                        <p className="font-medium">System Update</p>
                        <p className="text-xs text-muted-foreground">Audit logs backed up successfully</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="group relative">
                <Avatar className="h-9 w-9 cursor-pointer border border-border/60 transition-transform hover:scale-105">
                  <img src="https://i.pravatar.cc/150?u=dr_smith" alt="Dr. Profile" className="h-full w-full object-cover" />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-xs font-semibold text-primary-foreground">DR</AvatarFallback>
                </Avatar>
                <div className="absolute right-0 top-full mt-2 hidden w-48 rounded-xl border border-border/60 bg-background/95 p-2 shadow-xl backdrop-blur-xl group-hover:block">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">Dr. Smith</p>
                    <p className="text-xs text-muted-foreground">Chief Transplant Surgeon</p>
                  </div>
                  <div className="my-1 h-px bg-border/60" />
                  <button className="w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-secondary/50 transition-colors">Profile Settings</button>
                  <button className="w-full rounded-md px-2 py-1.5 text-left text-sm text-destructive transition-colors hover:bg-destructive/10">Sign out</button>
                </div>
              </div>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-8">
            <div className="md:hidden mb-4">
              <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
              {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
