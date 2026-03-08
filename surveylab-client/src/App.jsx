import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Navbar from './components/common/Navbar';
import Loading from './components/common/Loading';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SurveyDesign from './pages/SurveyDesign';
import SurveyPreview from './pages/SurveyPreview';
import SurveyResults from './pages/SurveyResults';
import Analysis from './pages/Analysis';
import PublicSurvey from './pages/PublicSurvey';
import ThankYou from './pages/ThankYou';
import SampleSizeCalculator from './pages/SampleSizeCalculator';
import GitHubCallback from './pages/GitHubCallback';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) return <Loading />;

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/s/:token" element={<PublicSurvey />} />
      <Route path="/thank-you" element={<ThankYou />} />
      <Route path="/tools/sample-size" element={<SampleSizeCalculator />} />
      <Route path="/auth/github/callback" element={<GitHubCallback />} />

      {/* Protected routes */}
      <Route path="/dashboard" element={
        <PrivateRoute><Dashboard /></PrivateRoute>
      } />
      <Route path="/surveys/:id/design" element={
        <PrivateRoute><SurveyDesign /></PrivateRoute>
      } />
      <Route path="/surveys/:id/preview" element={
        <PrivateRoute><SurveyPreview /></PrivateRoute>
      } />
      <Route path="/surveys/:id/results" element={
        <PrivateRoute><SurveyResults /></PrivateRoute>
      } />
      <Route path="/surveys/:id/analysis" element={
        <PrivateRoute><Analysis /></PrivateRoute>
      } />
      <Route path="/profile" element={
        <PrivateRoute><Profile /></PrivateRoute>
      } />
      <Route path="/admin" element={
        <PrivateRoute><AdminDashboard /></PrivateRoute>
      } />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <AppRoutes />
        </main>
      </div>
    </AuthProvider>
  );
}
