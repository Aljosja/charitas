// Eigen knop "Installeer als app". Chrome op Android meldt soms ten onrechte dat de app al geïnstalleerd is,
// omdat er meer web-apps op hetzelfde adres (aljosja.github.io) staan. Via beforeinstallprompt lukt het wel.
// Chrome stuurt dit bericht alleen als de app installeerbaar is en nog niet geïnstalleerd.
import { useSyncExternalStore } from 'react';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let bericht: InstallPrompt | null = null;
const luisteraars = new Set<() => void>();
const meld = () => luisteraars.forEach((l) => l());

/** Vroeg aanroepen (in main.tsx): Chrome kan het bericht sturen voordat het startscherm er staat. */
export function volgInstallatie(venster: Window = window) {
  venster.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    bericht = e as InstallPrompt;
    meld();
  });
  venster.addEventListener('appinstalled', () => {
    bericht = null;
    meld();
  });
}

export function useInstalleren() {
  const kan = useSyncExternalStore(
    (l) => (luisteraars.add(l), () => luisteraars.delete(l)),
    () => bericht !== null
  );
  return {
    kan,
    installeer: async () => {
      const b = bericht;
      if (!b) return;
      // Een bericht werkt maar één keer; zegt de gebruiker nee, dan stuurt Chrome later vanzelf een nieuw.
      bericht = null;
      meld();
      await b.prompt();
      await b.userChoice;
    }
  };
}
