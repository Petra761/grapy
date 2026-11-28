import { useRef } from 'react';
import { Download } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Button } from '@/components/ui/button';

/** El QR abre la ficha del lote para el personal de bodega. */
export function urlDeFicha(id: string): string {
  return `${window.location.origin}/origen/${id}`;
}

/** QR del talón. Se dibuja a 512 px para que el PNG descargado se imprima nítido. */
export function QrLote({ id, codigo }: { id: string; codigo: string }) {
  return (
    <>
      <QRCodeCanvas
        id={`qr-${id}`}
        value={urlDeFicha(id)}
        size={512}
        marginSize={2}
        fgColor="#1E1424"
        style={{ width: '9rem', height: '9rem' }}
        role="img"
        aria-label={`Código QR del lote ${codigo}`}
      />
      <span className="text-ayuda text-tinta-suave">Escanea para ver el origen</span>
    </>
  );
}

export function BotonDescargarQr({ id, codigo }: { id: string; codigo: string }) {
  const enlace = useRef<HTMLAnchorElement>(null);

  function descargar() {
    const lienzo = document.getElementById(`qr-${id}`) as HTMLCanvasElement | null;
    if (!lienzo || !enlace.current) return;
    enlace.current.href = lienzo.toDataURL('image/png');
    enlace.current.download = `${codigo}.png`;
    enlace.current.click();
  }

  return (
    <>
      <Button onClick={descargar} className="w-full">
        <Download aria-hidden="true" />
        Descargar QR
      </Button>
      <a ref={enlace} hidden aria-hidden="true" tabIndex={-1} />
    </>
  );
}
