
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from 'react-router-dom';

import './App.css';
import Navbar from './components/Navbar/Navbar.jsx';
import Footer from './components/Footer/Footer.jsx';
import Home from './pages/Home/Home.jsx';
import Awareness from './pages/Awareness/Awareness.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.jsx';
import Login from './pages/Auth/Login.jsx';
import FuturePlanner from './pages/FuturePlanner/FuturePlanner.jsx';
import HelpBox from './pages/HelpBox.jsx';
import Leaderboard from './pages/Leaderboard/Leaderboard.jsx';
import NGO from './pages/NGO/NGO.jsx';
import RiskMap from './pages/RiskMap/RiskMap.jsx';
import RegionAnalysis from './pages/RegionAnalysis/RegionAnalysis.jsx';
import DataInsights from './pages/DataInsights/DataInsights.jsx';
import DataSources from './pages/DataSources/DataSources.jsx';
import SakhiAssistant from './components/ChatBot/ChatBot.jsx';

// Temporary page component.
// We'll replace these placeholders with the original SHIELD pages.
function PagePlaceholder({ title }) {
  const { id } = useParams();

  return (
    <section className="page-placeholder">
      <div className="page-placeholder__content">
        <span className="page-placeholder__label">
          SHIELD PLATFORM
        </span>

        <h1>{title}</h1>

        {id && <p>Region ID: {id}</p>}

        <p>
          This page is being migrated from the original SHIELD project.
        </p>
      </div>
    </section>
  );
}

function AppLayout() {
  return (
    <div className="app">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/awareness" element={<Awareness />} />

          <Route path="/future-planner" element={<FuturePlanner />} />

          <Route path="/helpbox" element={<HelpBox />} />

          <Route path="/leaderboard" element={<Leaderboard />} />

          <Route path="/ngo" element={<NGO />} />

          {/* Authentication-protected routes.
              Actual authentication will be integrated later. */}
          <Route
            path="/data-sources"
            element={
              <ProtectedRoute>
                <DataSources />
              </ProtectedRoute>
            }
          />

          <Route
            path="/risk-map"
            element={
              <ProtectedRoute allowedRoles={['gov_admin', 'ngo_user']}>
                <RiskMap />
              </ProtectedRoute>
            }
          />

          <Route
            path="/region/:id"
            element={
              <ProtectedRoute allowedRoles={['gov_admin', 'ngo_user']}>
                <RegionAnalysis />
              </ProtectedRoute>
            }
          />

          <Route
            path="/data-insights"
            element={
              <ProtectedRoute allowedRoles={['gov_admin', 'ngo_user']}>
                <DataInsights />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interventions"
            element={<PagePlaceholder title="Interventions" />}
          />

          {/* Unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <SakhiAssistant />


      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
