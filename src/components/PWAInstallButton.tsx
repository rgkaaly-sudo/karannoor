import React, { useState } from "react";
import { Download } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="btn-pw-outline pwa-install-btn"
        aria-label="Install Karanoor App"
      >
        <Download size={15} />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="btn-pw-outline pwa-install-btn"
        >
          <Download size={15} />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div
            className="modal-bg open"
            onClick={() => setShowIOSGuide(false)}
          >
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <div>
                  <span className="modal-kicker">iPhone / iPad App</span>
                  <h3>Install Karanoor on iOS</h3>
                </div>
                <button
                  type="button"
                  className="close-btn"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                >
                  ×
                </button>
              </div>
              <div className="notes-box">
                1. Tap the <strong>Share</strong> button in Safari&apos;s
                bottom toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
                <br />
                3. Tap <strong>Add</strong> to use Karanoor like a phone app.
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
