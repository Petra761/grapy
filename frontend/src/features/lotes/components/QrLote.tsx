import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Boton } from '../../../components/Boton';

export function QrLote({ id, codigo }: { id: string; codigo: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  // El QR abre la ficha del lote en la misma dirección donde corre la app
  const url = `${window.location.origin}/origen/${id}`;

  function descargar() {
    const canvas = lienzo.current;
    if (!canvas) return;
    const enlace = document.createElement('a');
    enlace.href = canvas.toDataURL('image/png');
    enlace.download = `${codigo}.png`;
    enlace.click();
  }

  return (
    <div className="qr">
      {/* Se dibuja a 600 px para que el PNG salga nítido */}
      <QRCodeCanvas
        ref={lienzo}
        value={url}
        size={600}
        marginSize={4}
        level="M"
        title={`QR del lote ${codigo}`}
        style={{ width: 192, height: 192 }}
      />
      <Boton variante="secundario" onClick={descargar}>
        Descargar QR
      </Boton>
    </div>
  );
}
