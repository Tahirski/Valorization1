import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import DashboardProduction from "./pages/DashboardProduction.tsx";
import DashboardMonitoring from "./pages/DashboardMonitoring.tsx";
import DashboardAnalytics from "./pages/DashboardAnalytics.tsx";
import DashboardSettings from "./pages/DashboardSettings.tsx";
import DashboardEducation from "./pages/DashboardEducation.tsx";
import DashboardDevices from "./pages/DashboardDevices.tsx";
import Auth from "./pages/Auth.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/production" element={
              <ProtectedRoute>
                <DashboardProduction />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/monitoring" element={
              <ProtectedRoute>
                <DashboardMonitoring />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/analytics" element={
              <ProtectedRoute>
                <DashboardAnalytics />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/settings" element={
              <ProtectedRoute>
                <DashboardSettings />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/education" element={
              <ProtectedRoute>
                <DashboardEducation />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/devices" element={
              <ProtectedRoute>
                <DashboardDevices />
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
