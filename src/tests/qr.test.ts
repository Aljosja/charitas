// Een betaalcode die de app toont, moet de scanner van een ander apparaat terug kunnen lezen (B-054).
import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { reserveer } from '../data/acties';
import { demodata, naarVandaag } from '../data/opslag';
import { betaalcodeVoor, codeNaarTekst, tekstNaarCode } from '../data/qr';

/** Tekent een QR-code als beeld, zoals een camera hem ziet: zwart op wit, met een witte rand. */
function alsBeeld(tekst: string, schaal = 6, rand = 4) {
  const qr = QRCode.create(tekst, { errorCorrectionLevel: 'M' });
  const n = qr.modules.size;
  const breed = (n + 2 * rand) * schaal;
  const data = new Uint8ClampedArray(breed * breed * 4).fill(255);
  for (let y = 0; y < breed; y++)
    for (let x = 0; x < breed; x++) {
      const mx = Math.floor(x / schaal) - rand;
      const my = Math.floor(y / schaal) - rand;
      if (mx >= 0 && my >= 0 && mx < n && my < n && qr.modules.get(my, mx)) {
        const i = (y * breed + x) * 4;
        data[i] = data[i + 1] = data[i + 2] = 0;
      }
    }
  return { data, breed, versie: qr.version };
}

describe('QR-code tonen en scannen', () => {
  it('een betaalcode met drie producten is terug te lezen en blijft klein', () => {
    const d = naarVandaag(demodata(), '2026-12-14');
    const u = reserveer(d, 'o-zon27', 'w-bakker', ['a-bakker-1', 'a-bakker-2', 'a-bakker-3']);
    if (!u.ok) throw new Error(u.fout);
    const code = betaalcodeVoor(u.resultaat, 'Zon-27');
    const beeld = alsBeeld(codeNaarTekst(code));
    expect(beeld.versie).toBeLessThanOrEqual(12);
    const gelezen = jsQR(beeld.data, beeld.breed, beeld.breed);
    expect(gelezen).not.toBeNull();
    expect(tekstNaarCode(gelezen!.data)).toEqual(code);
  });

  it('een ontvangcode is terug te lezen', () => {
    const tekst = codeNaarTekst({ soort: 'ontvang', naar: 'o-zon27', naam: 'Zon-27' });
    const beeld = alsBeeld(tekst);
    expect(tekstNaarCode(jsQR(beeld.data, beeld.breed, beeld.breed)!.data)).toEqual({ soort: 'ontvang', naar: 'o-zon27', naam: 'Zon-27' });
  });
});
