// Toont een QR-code. De code wordt op het apparaat zelf gemaakt, zonder externe dienst.
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function QrCode({ tekst, label }: { tekst: string; label: string }) {
  const [plaatje, setPlaatje] = useState<string | null>(null);
  useEffect(() => {
    let weg = false;
    QRCode.toDataURL(tekst, { errorCorrectionLevel: 'M', margin: 0, width: 420, color: { dark: '#2b2228', light: '#ffffff' } })
      .then((url) => !weg && setPlaatje(url))
      .catch(() => !weg && setPlaatje(null));
    return () => {
      weg = true;
    };
  }, [tekst]);
  return (
    <div className="ch-qr" role="img" aria-label={label}>
      {plaatje ? <img src={plaatje} alt="" /> : null}
    </div>
  );
}
