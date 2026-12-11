import logo from '../assets/logo.png';

/**
 * Transitional loading screen displaying the app logo before entering the studio.
 */
export function LoadingScreen() {
  return (
    <div className="loading-shell" role="status" aria-live="polite" aria-label="Loading AI Voice Assistant">
      <div className="loading-content">
        <div className="loading-logo-ring">
          <img src={logo} alt="AI Voice Assistant logo" className="loading-logo" />
        </div>
        <p className="loading-title">AI Voice Assistant</p>
        <div className="loading-bar" aria-hidden="true">
          <span className="loading-bar-fill" />
        </div>
      </div>
    </div>
  );
}
