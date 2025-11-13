
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import CostItems from "./pages/CostItems";
import ProposalReview from "./pages/ProposalReview";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import Unauthorized from "./pages/Unauthorized";
import Proposals from "./pages/Proposals";
import NewOpportunity from "./pages/NewOpportunity";
import AddOpportunityItem from "./pages/AddOpportunityItem";
import ProposalView from "./pages/ProposalView";
import UsersManagement from "./pages/UsersManagement";

// Create a client
const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/unauthorized" element={<Unauthorized />} />
              
              {/* Protected routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/proposals" 
                element={
                  <ProtectedRoute>
                    <Proposals />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/proposals/new" 
                element={
                  <ProtectedRoute>
                    <NewOpportunity />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/proposals/:id/view" 
                element={
                  <ProtectedRoute>
                    <ProposalView />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/proposals/:id/review" 
                element={
                  <ProtectedRoute allowedRoles={['analista', 'gerente', 'admin']}>
                    <ProposalReview />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/opportunity/add-item" 
                element={
                  <ProtectedRoute>
                    <AddOpportunityItem />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/cost-items" 
                element={
                  <ProtectedRoute allowedRoles={['gerente', 'admin']}>
                    <CostItems />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/users" 
                element={
                  <ProtectedRoute allowedRoles={['gerente', 'admin']}>
                    <UsersManagement />
                  </ProtectedRoute>
                } 
              />
              
              {/* Redirects */}
              <Route path="/" element={<Navigate to="/dashboard" />} />
              
              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
        
        {/* Toasters */}
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
