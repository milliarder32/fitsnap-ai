import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useTelegram } from './hooks/useTelegram';
import Layout from './components/Layout';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import Camera from './components/Camera';
import History from './components/History';
import Settings from './components/Settings';
import Loading from './components/Loading';

function App() {
  const { authToken, webApp } = useTelegram();
  const [isLoading, setIsLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    if (webApp) {
      webApp.ready();
      webApp.expand();
    }

    fetch(`/api/user/profile`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          return null;
        }
        return res.json();
      })
      .then((data) => {
        setHasProfile(Boolean(data?.age && data?.weight && data?.height));
      })
      .catch(() => {
        setHasProfile(false);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [authToken, webApp]);

  if (isLoading) {
    return <Loading />;
  }

  if (!hasProfile) {
    return <Onboarding onComplete={() => setHasProfile(true)} />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/camera" element={<Camera />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
