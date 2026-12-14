// Scant een QR-code met de camera (B-054). Gebruikt BarcodeDetector als de browser dat heeft, anders jsQR.
import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { t } from '../teksten';

interface Detector {
  detect: (bron: CanvasImageSource) => Promise<{ rawValue: string }[]>;
}
type DetectorKlasse = { new (o: { formats: string[] }): Detector; getSupportedFormats?: () => Promise<string[]> };

async function maakDetector(): Promise<Detector | null> {
  const Klasse = (globalThis as unknown as { BarcodeDetector?: DetectorKlasse }).BarcodeDetector;
  if (!Klasse) return null;
  try {
    const formats = (await Klasse.getSupportedFormats?.()) ?? ['qr_code'];
    return formats.includes('qr_code') ? new Klasse({ formats: ['qr_code'] }) : null;
  } catch {
    return null;
  }
}

/**
 * Zolang dit onderdeel zichtbaar is, staat de camera aan. Bij een gevonden code roept het onCode aan;
 * geeft onCode true terug, dan stopt het scannen.
 */
export function Scanner({ onCode, tekst }: { onCode: (tekst: string) => boolean; tekst: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [staat, setStaat] = useState<'start' | 'aan' | 'fout'>('start');
  const terugmelding = useRef(onCode);
  terugmelding.current = onCode;

  useEffect(() => {
    let stroom: MediaStream | null = null;
    let klaar = false;
    let wacht = 0;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStaat('fout');
        return;
      }
      try {
        stroom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      } catch {
        if (!klaar) setStaat('fout');
        return;
      }
      if (klaar || !video.current) {
        stroom.getTracks().forEach((s) => s.stop());
        return;
      }
      video.current.srcObject = stroom;
      video.current.setAttribute('playsinline', 'true');
      await video.current.play().catch(() => undefined);
      setStaat('aan');
      const detector = await maakDetector();

      const kijk = async () => {
        if (klaar || !video.current) return;
        const v = video.current;
        let gevonden: string | null = null;
        if (v.readyState >= 2 && v.videoWidth > 0) {
          if (detector) {
            try {
              gevonden = (await detector.detect(v))[0]?.rawValue ?? null;
            } catch {
              gevonden = null;
            }
          } else if (ctx) {
            const schaal = Math.min(1, 640 / v.videoWidth);
            canvas.width = Math.round(v.videoWidth * schaal);
            canvas.height = Math.round(v.videoHeight * schaal);
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            const beeld = ctx.getImageData(0, 0, canvas.width, canvas.height);
            gevonden = jsQR(beeld.data, beeld.width, beeld.height, { inversionAttempts: 'dontInvert' })?.data ?? null;
          }
        }
        if (gevonden && !klaar && terugmelding.current(gevonden)) {
          klaar = true;
          return;
        }
        wacht = window.setTimeout(kijk, 200);
      };
      kijk();
    }
    start();

    return () => {
      klaar = true;
      window.clearTimeout(wacht);
      stroom?.getTracks().forEach((s) => s.stop());
    };
  }, []);

  return (
    <div className="ch-stapel ch-stapel--12">
      <div className="ch-camera" role="img" aria-label={t.scanner.camera}>
        <video ref={video} muted playsInline aria-hidden="true" />
        {staat === 'aan' ? <div className="ch-camera__kader" /> : null}
        {staat === 'start' ? <p className="ch-tekst ch-camera__tekst">{t.scanner.starten}</p> : null}
        {staat === 'fout' ? (
          <div className="ch-camera__tekst">
            <p className="ch-tekst ch-vet">{t.scanner.geenCamera}</p>
            <p className="ch-tekst">{t.scanner.geenCameraUitleg}</p>
          </div>
        ) : null}
      </div>
      <p className="ch-tekst">{tekst}</p>
    </div>
  );
}
