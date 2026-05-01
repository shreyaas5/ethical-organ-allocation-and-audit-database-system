import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Donors from "./pages/Donors.tsx";
import Recipients from "./pages/Recipients.tsx";
import Organs from "./pages/Organs.tsx";
import Allocation from "./pages/Allocation.tsx";
import WaitingList from "./pages/WaitingList.tsx";
import AuditLogs from "./pages/AuditLogs.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/donors" element={<Donors />} />
          <Route path="/recipients" element={<Recipients />} />
          <Route path="/organs" element={<Organs />} />
          <Route path="/allocation" element={<Allocation />} />
          <Route path="/waiting-list" element={<WaitingList />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
