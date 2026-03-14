import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import Navbar from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import VoiceAssistant from './components/VoiceAssistant'; // Import the new VoiceAssistant component

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import MarketplacePage from './pages/MarketplacePage';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import CheckoutPage from './pages/CheckoutPage';
import BuyerProfilePage from './pages/BuyerProfilePage';
import FarmerDashboard from './pages/FarmerDashboard';
import ShopManagementPage from './pages/ShopManagementPage';
import ProductManagementPage from './pages/ProductManagementPage';
import NegotiationPage from './pages/NegotiationPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />

              {/* Protected Routes (Any logged-in user) */}
              <Route path="/marketplace" element={
                <ProtectedRoute><MarketplacePage /></ProtectedRoute>
              } />
              <Route path="/shop/:id" element={
                <ProtectedRoute><ShopPage /></ProtectedRoute>
              } />
              <Route path="/product/:id" element={
                <ProtectedRoute><ProductPage /></ProtectedRoute>
              } />
              <Route path="/negotiation/:id" element={
                <ProtectedRoute><NegotiationPage /></ProtectedRoute>
              } />
              <Route path="/checkout/:id" element={
                <ProtectedRoute><CheckoutPage /></ProtectedRoute>
              } />

              {/* Buyer Only Routes */}
              <Route path="/buyer/profile" element={
                <ProtectedRoute allowedRole="buyer"><BuyerProfilePage /></ProtectedRoute>
              } />

              {/* Farmer Only Routes */}
              <Route path="/farmer/dashboard" element={
                <ProtectedRoute allowedRole="farmer"><FarmerDashboard /></ProtectedRoute>
              } />
              <Route path="/farmer/shop" element={
                <ProtectedRoute allowedRole="farmer"><ShopManagementPage /></ProtectedRoute>
              } />
              <Route path="/farmer/products" element={
                <ProtectedRoute allowedRole="farmer"><ProductManagementPage /></ProtectedRoute>
              } />
            </Routes>
          </main>
          
          {/* Voice Assistant is placed outside <main> and <Routes> 
            to remain persistent and visible across the entire application.
          */}
          <VoiceAssistant />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;