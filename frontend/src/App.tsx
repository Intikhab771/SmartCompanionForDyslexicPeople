import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useSettingsStore } from './store/settingsStore';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import TaskPage from './pages/TaskPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function App() {
  const { fontPreference, highContrast } = useSettingsStore();

  // Apply accessibility settings to body
  useEffect(() => {
    // Remove all font classes
    document.body.classList.remove('font-dyslexic', 'font-lexend');
    
    // Apply selected font
    if (fontPreference === 'OpenDyslexic') {
      document.body.classList.add('font-dyslexic');
    } else if (fontPreference === 'Lexend') {
      document.body.classList.add('font-lexend');
    }

    // Apply high contrast
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [fontPreference, highContrast]);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/task/:taskId" element={<TaskPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
