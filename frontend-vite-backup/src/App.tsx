import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Layout } from '@/components/layout/Layout';
import { PageLoader } from '@/components/ui/PageLoader';

// Page components (lazy loaded)
const Landing = lazy(() => import('@/pages/Landing').then(m => ({ default: m.Landing })));
const Login = lazy(() => import('@/pages/auth/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('@/pages/auth/Register').then(m => ({ default: m.Register })));
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard').then(m => ({ default: m.Dashboard })));
const NewInvestigation = lazy(() => import('@/pages/investigations/NewInvestigation').then(m => ({ default: m.NewInvestigation })));
const InvestigationDetail = lazy(() => import('@/pages/investigations/InvestigationDetail').then(m => ({ default: m.InvestigationDetail })));
const ImageAnalysis = lazy(() => import('@/pages/analysis/ImageAnalysis').then(m => ({ default: m.ImageAnalysis })));
const VideoAnalysis = lazy(() => import('@/pages/analysis/VideoAnalysis').then(m => ({ default: m.VideoAnalysis })));
const AudioAnalysis = lazy(() => import('@/pages/analysis/AudioAnalysis').then(m => ({ default: m.AudioAnalysis })));
const EvidenceFusion = lazy(() => import('@/pages/analysis/EvidenceFusion').then(m => ({ default: m.EvidenceFusion })));
const InvestigationReport = lazy(() => import('@/pages/reports/InvestigationReport').then(m => ({ default: m.InvestigationReport })));
const InvestigationHistory = lazy(() => import('@/pages/investigations/InvestigationHistory').then(m => ({ default: m.InvestigationHistory })));
const Settings = lazy(() => import('@/pages/settings/Settings').then(m => ({ default: m.Settings })));
const ModelTransparency = lazy(() => import('@/pages/transparency/ModelTransparency').then(m => ({ default: m.ModelTransparency })));
const NotFound = lazy(() => import('@/pages/NotFound').then(m => ({ default: m.NotFound })));

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/investigations/new" element={<NewInvestigation />} />
          <Route path="/investigations/:id" element={<InvestigationDetail />} />
          <Route path="/investigations/:id/image" element={<ImageAnalysis />} />
          <Route path="/investigations/:id/video" element={<VideoAnalysis />} />
          <Route path="/investigations/:id/audio" element={<AudioAnalysis />} />
          <Route path="/investigations/:id/fusion" element={<EvidenceFusion />} />
          <Route path="/investigations/:id/report" element={<InvestigationReport />} />
          <Route path="/investigations" element={<InvestigationHistory />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/transparency" element={<ModelTransparency />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;