import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/lib/context/AuthContext';
import { useEffect } from 'react';
import { loadAllPOIsIntoIndex } from '@/lib/firebase/poi';
import { getLogger } from '@/lib/utils/logger';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Search from '@/pages/Search';
import UserDashboard from '@/pages/user/Index';
import AdminDashboard from '@/pages/admin/Index';
import NotFound from '@/pages/NotFound';

const logger = getLogger('App');
const queryClient = new QueryClient();

// Initialize the application
const AppInitializer = () => {
  useEffect(() => {
    const initialize = async () => {
      try {
        logger.info('Initializing EPLQ system');
        // Load POIs into the in-memory index
        await loadAllPOIsIntoIndex();
        logger.info('EPLQ system initialized successfully');
      } catch (error) {
        logger.error('Error initializing EPLQ system:', error);
      }
    };

    initialize();
  }, []);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <AuthProvider>
        <BrowserRouter>
          <AppInitializer />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/search" element={<Search />} />
            <Route path="/user" element={<UserDashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;