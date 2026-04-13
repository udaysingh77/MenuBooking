import { useState } from 'react';
import AdminTopBar from '../components/AdminTopBar.jsx';
import AdminNavBar from '../components/AdminNavBar.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { getBulkQR } from '../api/client.js';

export default function AdminQRPage() {
  const [qrCodes, setQrCodes] = useState([]);
  const [qrCount, setQrCount] = useState(10);
  const [qrLoading, setQrLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateQR = async () => {
    try {
      setQrLoading(true);
      setError('');
      const data = await getBulkQR(qrCount);
      setQrCodes(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Could not generate QR codes.');
    } finally {
      setQrLoading(false);
    }
  };

  const downloadQR = (qr) => {
    const link = document.createElement('a');
    link.href = qr.qrDataUrl;
    link.download = `table-${qr.tableNumber}-qr.png`;
    link.click();
  };

  const downloadAll = () => {
    qrCodes.forEach((qr) => downloadQR(qr));
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <AdminTopBar />
      <main className="pt-20 pb-28 px-4 sm:px-6 max-w-4xl mx-auto">
        <section className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black font-headline text-on-surface dark:text-white tracking-tight mb-1">
            Table QR Codes
          </h1>
          <p className="text-on-surface-variant dark:text-zinc-400 text-sm">
            Generate and download QR codes for your tables
          </p>
        </section>

        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        <div className="bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-4 sm:p-6 mb-8 border border-zinc-200 dark:border-zinc-800 transition-colors">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold text-on-surface-variant dark:text-zinc-400">
              Number of tables:
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={qrCount}
              onChange={(e) => setQrCount(Number(e.target.value))}
              className="w-20 px-3 py-2 rounded-lg bg-surface-container-low dark:bg-zinc-800 text-on-surface dark:text-white text-sm font-bold outline-none focus:ring-2 focus:ring-orange-500/30 border border-zinc-200 dark:border-zinc-700 transition-colors"
            />
            <button
              type="button"
              onClick={handleGenerateQR}
              disabled={qrLoading}
              className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-transform disabled:opacity-60"
            >
              {qrLoading ? 'Generating...' : 'Generate QR Codes'}
            </button>
          </div>
        </div>

        {qrCodes.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-on-surface-variant dark:text-zinc-400 text-sm font-semibold">
                {qrCodes.length} QR code{qrCodes.length !== 1 ? 's' : ''} generated
              </p>
              <button
                type="button"
                onClick={downloadAll}
                className="text-sm font-bold text-primary dark:text-orange-400 hover:text-primary-dim dark:hover:text-orange-300 flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-base">download</span>
                Download All
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {qrCodes.map((qr) => (
                <div
                  key={qr.tableNumber}
                  className="bg-white dark:bg-white rounded-xl p-3 sm:p-4 flex flex-col items-center gap-2 border border-zinc-200 dark:border-zinc-700"
                >
                  <img
                    src={qr.qrDataUrl}
                    alt={`Table ${qr.tableNumber}`}
                    className="w-full aspect-square"
                  />
                  <span className="font-headline font-bold text-sm text-zinc-900">
                    Table {qr.tableNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => downloadQR(qr)}
                    className="text-xs text-orange-600 font-bold hover:underline"
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
      <AdminNavBar />
    </div>
  );
}
