import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FridgeProvider } from './context/FridgeContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ScanFridge from './pages/ScanFridge';
import BillScanner from './pages/BillScanner';
import Recipes from './pages/Recipes';
import CookingPage from './pages/CookingPage';
import Saves from './pages/Saves';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      {isAuthenticated && <Navbar />}
      <Routes>
        <Route path="/" element={
          <PublicRoute><Landing /></PublicRoute>
        } />
        <Route path="/login" element={
          <PublicRoute><Login /></PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute><Register /></PublicRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/scan" element={
          <ProtectedRoute><ScanFridge /></ProtectedRoute>
        } />
        <Route path="/bill" element={
          <ProtectedRoute><BillScanner /></ProtectedRoute>
        } />
        <Route path="/recipes" element={
          <ProtectedRoute><Recipes /></ProtectedRoute>
        } />
        <Route path="/cook/:recipeTitle" element={
          <ProtectedRoute><CookingPage /></ProtectedRoute>
        } />
        <Route path="/saves" element={
          <ProtectedRoute><Saves /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <FridgeProvider>
          <AppRoutes />
        </FridgeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
