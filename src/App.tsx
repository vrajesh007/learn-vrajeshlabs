import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PrimerPage } from './pages/PrimerPage';
import { FacultyPage } from './pages/FacultyPage';
import { ChecklistsPage } from './pages/ChecklistsPage';
import { AiSetupStudio } from './labs/AiSetupStudio';
import { BrowserStudio } from './labs/BrowserStudio';
import { NetworkStudio } from './labs/NetworkStudio';
import { IdentityStudio } from './labs/IdentityStudio';
import { AiReviewStudio } from './labs/AiReviewStudio';
import { DataPerfStudio } from './labs/DataPerfStudio';
import { PackagingStudio } from './labs/PackagingStudio';
import { DeploymentStudio } from './labs/DeploymentStudio';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/primer" element={<PrimerPage />} />
            <Route path="/ai-setup" element={<AiSetupStudio />} />
            <Route path="/boundary/browser" element={<BrowserStudio />} />
            <Route path="/boundary/network" element={<NetworkStudio />} />
            <Route path="/boundary/identity" element={<IdentityStudio />} />
            <Route path="/boundary/ai-review" element={<AiReviewStudio />} />
            <Route path="/boundary/data" element={<DataPerfStudio />} />
            <Route path="/boundary/packaging" element={<PackagingStudio />} />
            <Route path="/boundary/deployment" element={<DeploymentStudio />} />
            <Route path="/faculty" element={<FacultyPage />} />
            <Route path="/checklists" element={<ChecklistsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
