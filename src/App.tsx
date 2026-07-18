import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import AuthModal from "@/components/AuthModal";
import Landing from "./pages/Landing.tsx";
import Index from "./pages/Index.tsx";
import Roadmap from "./pages/Roadmap.tsx";
import Valuator from "./pages/Valuator.tsx";
import TransitionHub from "./pages/TransitionHub.tsx";
import Auth from "./pages/Auth.tsx";
import AdminPanel from "./pages/AdminPanel.tsx";
import MyDocuments from "./pages/MyDocuments.tsx";
import NotFound from "./pages/NotFound.tsx";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AuthModal />
          <Routes>
            <Route path="/auth" element={<Auth />} />
            {/* Public routes — browse freely (login required only for active actions) */}
            <Route path="/" element={<Landing />} />
            <Route path="/intelligence" element={<Index />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/valuator" element={<Valuator />} />
            <Route path="/transition" element={<TransitionHub />} />
            <Route
              path="/my-documents"
              element={
                <ProtectedRoute requireAuth>
                  <MyDocuments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
