import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { Container } from './components/layout/Container';
import { Footer } from './components/layout/Footer';
import { StarfieldBackground } from './components/layout/StarfieldBackground';
import { Loader } from './components/common/Loader';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const PredictPage = lazy(() =>
  import('./pages/PredictPage').then((m) => ({ default: m.PredictPage }))
);
const ExplainPage = lazy(() =>
  import('./pages/ExplainPage').then((m) => ({ default: m.ExplainPage }))
);
const BatchPage = lazy(() => import('./pages/BatchPage').then((m) => ({ default: m.BatchPage })));
const GlobalPage = lazy(() =>
  import('./pages/GlobalPage').then((m) => ({ default: m.GlobalPage }))
);

const PageTransition = ({ children }: { children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25 }}
  >
    {children}
  </motion.div>
);

const LoadingShell = () => (
  <div className="mt-16 flex justify-center">
    <Loader label="Loading page..." />
  </div>
);

function App() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen">
      <StarfieldBackground />
      <div className="relative z-10 flex min-h-screen flex-col px-3 py-6 sm:px-6">
        <div className="site-shell flex flex-1 flex-col">
          <Navbar />
          <Container>
            <Suspense fallback={<LoadingShell />}>
              <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                  <Route
                    path="/"
                    element={
                      <PageTransition>
                        <HomePage />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/predict"
                    element={
                      <PageTransition>
                        <PredictPage />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/explain"
                    element={
                      <PageTransition>
                        <ExplainPage />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/batch"
                    element={
                      <PageTransition>
                        <BatchPage />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/global"
                    element={
                      <PageTransition>
                        <GlobalPage />
                      </PageTransition>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AnimatePresence>
            </Suspense>
          </Container>
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default App;
