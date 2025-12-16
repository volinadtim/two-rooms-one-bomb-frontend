import { useState } from 'react';
import { QrReader } from 'react-qr-reader';
import { useNavigate } from 'react-router-dom';

export default function QRScanner() {
  const [data, setData] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleScan(result: string | null) {
    if (result) {
      setData(result);
      // Assume QR code contains URL like http://.../room/{roomId}
      const match = result.match(/\/join\/([A-Z0-9]{6})/i);
      if (match) {
        navigate(`/room/${match[1].toUpperCase()}`);
      } else {
        alert('Invalid QR code');
      }
    }
  }

  return (
    <div style={{ maxWidth: 320, margin: 'auto' }}>
      <QrReader
        onResult={(result, error) => {
          if (result) {
            handleScan(result?.getText());
          }
        }}
        constraints={{ facingMode: 'environment' }}
        // style={{ width: '100%' }}
        />
    </div>
  );
}
