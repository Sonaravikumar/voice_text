import { useEffect, useState } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { LoginPage } from './components/LoginPage';
import { VoicePromptTester } from './components/VoicePromptTester';

type AuthStage = 'login' | 'loading' | 'authenticated';

const LOADING_DURATION_MS = 1400;

export function App() {
  const [stage, setStage] = useState<AuthStage>('login');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    if (stage !== 'loading') return;
    const timer = window.setTimeout(() => {
      setStage('authenticated');
    }, LOADING_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [stage]);

  if (stage === 'login') {
    return (
      <LoginPage
        onLoginSuccess={(email) => {
          setUserEmail(email);
          setStage('loading');
        }}
      />
    );
  }

  if (stage === 'loading') {
    return <LoadingScreen />;
  }

  return (
    <VoicePromptTester
      userEmail={userEmail}
      onLogout={() => setStage('login')}
    />
  );
}

export default App;
