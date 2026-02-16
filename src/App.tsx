import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminRoute } from "@/components/AdminRoute";
import { ThemeProvider } from "@/components/theme-provider";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import InterviewSetup from "./pages/InterviewSetup";
import InterviewConfirmation from "./pages/InterviewConfirmation";
import InterviewSession from "./pages/InterviewSession";
import VoiceInterview from "./pages/VoiceInterview";
import InterviewResults from "./pages/InterviewResults";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Courses from "./pages/Courses";
import InterviewPractice from "./pages/InterviewPractice";
import AptitudeRound from "./pages/interview-practice/AptitudeRound";
import DSARound from "./pages/interview-practice/DSARound";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import AboutUs from "./pages/AboutUs";
import PythonInterview from "./pages/PythonInterview";
import PythonDSA from "./pages/PythonDSA";


const queryClient = new QueryClient();



const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/auth" element={<Auth />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/interview/confirmation"
                element={
                  <ProtectedRoute>
                    <InterviewConfirmation />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/interview/setup"
                element={
                  <ProtectedRoute>
                    <InterviewSetup />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/interview/session"
                element={
                  <ProtectedRoute>
                    <InterviewSession />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/interview/voice"
                element={
                  <ProtectedRoute>
                    <VoiceInterview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/interview/results"
                element={
                  <ProtectedRoute>
                    <InterviewResults />
                  </ProtectedRoute>
                }
              />
              <Route path="/interview-practice" element={<InterviewPractice />} />
              <Route path="/interview-practice/aptitude" element={<AptitudeRound />} />
              <Route path="/interview-practice/dsa" element={<DSARound />} />
              <Route path="/interview-practice/python-dsa" element={<PythonDSA />} />
              <Route path="/interview/python" element={<PythonInterview />} />

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
