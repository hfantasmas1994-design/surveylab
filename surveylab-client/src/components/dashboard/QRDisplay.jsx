import { useState } from 'react';
import { Copy, Check, Download, QrCode, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QRDisplay({ qrCode, surveyUrl, surveyTitle }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(surveyUrl);
      setCopied(true);
      toast.success('Enlace copiado al portapapeles');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('No se pudo copiar el enlace');
    }
  };

  const handleDownloadQR = () => {
    if (!qrCode) return;
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `${surveyTitle || 'encuesta'}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('QR descargado');
  };

  return (
    <div className="text-center space-y-6">
      {/* QR Code */}
      <div className="inline-block p-4 bg-white rounded-2xl shadow-lg border border-slate-100">
        {qrCode ? (
          <img src={qrCode} alt="Codigo QR" className="w-64 h-64 mx-auto" />
        ) : (
          <div className="w-64 h-64 flex items-center justify-center bg-slate-50 rounded-xl">
            <QrCode className="w-16 h-16 text-slate-300" />
          </div>
        )}
      </div>

      {/* Survey URL */}
      {surveyUrl && (
        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Enlace de la encuesta</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={surveyUrl}
              readOnly
              className="input text-sm bg-white text-center flex-1"
            />
            <button
              onClick={handleCopy}
              className={`btn-icon flex-shrink-0 ${copied ? 'text-emerald-500' : ''}`}
              title="Copiar enlace"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-center gap-3">
        <button onClick={handleCopy} className="btn-primary text-sm">
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copiado' : 'Copiar Enlace'}
        </button>
        {qrCode && (
          <button onClick={handleDownloadQR} className="btn-secondary text-sm">
            <Download className="w-4 h-4" />
            Descargar QR
          </button>
        )}
        {surveyUrl && (
          <a href={surveyUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
            <ExternalLink className="w-4 h-4" />
            Abrir
          </a>
        )}
      </div>
    </div>
  );
}
