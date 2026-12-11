import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  // Native one-tap install on Android Chrome / Desktop Chrome / Edge
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-amber-500 text-stone-950 text-sm font-bold hover:bg-amber-400 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Install app</span>
      </button>
    );
  }

  // Helpful fallback guide for iOS Safari or Android Chrome when beforeinstallprompt hasn't fired
  if (isIOS || isAndroid) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-amber-100/90 border border-amber-300/80 text-sm font-bold text-amber-950 hover:bg-amber-200/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
        >
          <Download className="w-4 h-4 text-amber-800 shrink-0" />
          <span>Install app</span>
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-[#FFFCF5] border border-amber-200 p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-extrabold text-stone-900"
                >
                  {isIOS ? 'Install on iPhone / iPad' : 'Install on Android'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install guide"
                  className="flex items-center justify-center min-h-[40px] min-w-[40px] -mt-1 -mr-1 rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <ol className="mt-3 space-y-2 text-sm text-stone-700 list-decimal list-inside leading-relaxed">
                  <li>
                    Open this page in <strong>Safari</strong>.
                  </li>
                  <li>
                    Tap the <strong>Share</strong> icon in the bottom toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </li>
                </ol>
              ) : (
                <ol className="mt-3 space-y-2 text-sm text-stone-700 list-decimal list-inside leading-relaxed">
                  <li>
                    Make sure you opened this link directly in <strong>Chrome</strong> (not inside WhatsApp or Gmail’s built-in viewer).
                  </li>
                  <li>
                    Tap the <strong>⋮</strong> menu in the top-right corner of Chrome.
                  </li>
                  <li>
                    Tap <strong>Add to Home screen</strong> → <strong>Install</strong>.
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-2xl bg-amber-500 text-stone-950 text-sm font-bold hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
