import { Container, Box, HStack, Button, Flex, Text } from '@chakra-ui/react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage'; 
import { ManagementPage } from './pages/ManagementPage'; 
import CustomersPage from './pages/CustomersPage';
import { SalesPage } from './pages/SalesPage';
import { ModificationsPage } from './pages/ModificationsPage';
import { AuthPage } from './pages/AuthPage';
import { useAuthStore } from './store/useAuthStore';
import { Toaster } from "./components/ui/toaster"; 
import { LuCar, LuUsers, LuTrendingUp, LuWrench, LuLogOut } from "react-icons/lu";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { token, logout } = useAuthStore();
  
  // FIXED: Removed "/" from this array so navbar shows on Landing Page
  const hideNav = ["/login"].includes(location.pathname);
  
  if (!token || hideNav) return null;

  return (
    <Box px={8} py={4} bg="white" borderBottom="1px solid" borderColor="gray.100" position="sticky" top="0" zIndex="10">
      <Container maxW="container.xl">
        <Flex justify="space-between" align="center">
          <HStack gap="2" as={Link} to="/" _hover={{ opacity: 0.7 }}>
            <LuCar size={24} color="#2563eb" />
            <Text fontWeight="bold" fontSize="xl">AUTO.LOGIC</Text>
          </HStack>

          <HStack gap="2">
            <Button asChild variant={location.pathname === "/inventory" ? "solid" : "ghost"} colorPalette="blue">
              <Link to="/inventory"><LuCar /> Inventory</Link>
            </Button>
            <Button asChild variant={location.pathname === "/customers" ? "solid" : "ghost"} colorPalette="blue">
              <Link to="/customers"><LuUsers /> Customers</Link>
            </Button>
            <Button asChild variant={location.pathname === "/sales" ? "solid" : "ghost"} colorPalette="blue">
              <Link to="/sales"><LuTrendingUp /> Sales</Link>
            </Button>
            <Button asChild variant={location.pathname === "/modifications" ? "solid" : "ghost"} colorPalette="blue">
              <Link to="/modifications"><LuWrench /> Modifications</Link>
            </Button>
            
            <Box borderLeft="1px solid" borderColor="gray.200" height="20px" mx="2" />
            
            <Button variant="ghost" colorPalette="red" onClick={() => { logout(); navigate('/login'); }}>
              <LuLogOut /> Logout
            </Button>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
};

export default function App() {
  const { token } = useAuthStore();

  return (
    <BrowserRouter>
      <Box minH="100vh" bg="gray.50">
        <Navbar />
        <Routes>
          <Route path="/login" element={!token ? <AuthPage /> : <Navigate to="/" />} />
          
          {/* Protected Routes */}
          <Route path="/" element={token ? <LandingPage /> : <Navigate to="/login" />} />
          <Route path="/inventory" element={token ? <DashboardWrapper><ManagementPage /></DashboardWrapper> : <Navigate to="/login" />} />
          <Route path="/customers" element={token ? <DashboardWrapper><CustomersPage /></DashboardWrapper> : <Navigate to="/login" />} />
          <Route path="/sales" element={token ? <DashboardWrapper><SalesPage /></DashboardWrapper> : <Navigate to="/login" />} />
          <Route path="/modifications" element={token ? <DashboardWrapper><ModificationsPage /></DashboardWrapper> : <Navigate to="/login" />} />
          
          <Route path="*" element={<Navigate to={token ? "/" : "/login"} />} />
        </Routes>
        <Toaster />
      </Box>
    </BrowserRouter>
  );
}

const DashboardWrapper = ({ children }: { children: React.ReactNode }) => (
  <Container maxW="container.xl" py={10}>
    <Box p={8} bg="white" shadow="sm" borderRadius="xl" border="1px solid" borderColor="gray.200">
      {children}
    </Box>
  </Container>
);