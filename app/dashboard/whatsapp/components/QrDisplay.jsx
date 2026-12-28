import { useEffect, useState } from 'react';

export const QrDisplay = ({ qrData, isConnected, loading, connectionState }) => {
  const expiresAt = qrData?.expiresAt == null ? Number.NaN : Number(qrData.expiresAt);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!Number.isFinite(expiresAt)) return;

    const interval = setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= expiresAt) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const timeRemaining = Number.isFinite(expiresAt)
    ? Math.max(0, Math.floor((expiresAt - now) / 1000))
    : qrData?.timeRemaining ?? 0;

  if (loading) return <div className="text-slate-600 dark:text-slate-300">Cargando instancia de WhatsApp...</div>;
  if (isConnected) return <div className="text-green-500 dark:text-green-400">✅ WhatsApp Conectado</div>;

  // ✅ Mostrar estado de reconexión
  if (connectionState?.status === 'reconnecting') {
    return (
      <div className="p-6 border rounded-xl bg-blue-50 shadow-lg text-center dark:border-blue-800/60 dark:bg-blue-950/40">
        <div className="flex items-center justify-center mb-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        </div>
        <h3 className="text-lg font-bold mb-2 text-blue-700 dark:text-blue-300">🔄 Reconectando...</h3>
        <p className="text-sm text-blue-600 dark:text-blue-200">
          {connectionState?.message || 'Intentando reconectar con credenciales existentes...'}
        </p>
      </div>
    );
  }

  // Renderizar el QR
  return (
    <div className="p-4 border rounded-xl bg-white shadow-lg text-center dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-slate-100">Escanea el código QR</h3>
      
      {/* ✅ Mensajes contextuales según el tipo de desconexión */}
      {connectionState?.status === 'logged_out' && (
        <div className="mb-4 rounded-lg bg-yellow-50 border border-yellow-200 p-3 dark:border-yellow-700 dark:bg-yellow-950/40">
          <p className="text-sm text-yellow-700 dark:text-yellow-200">⚠️ La sesión fue cerrada desde el teléfono.</p>
        </div>
      )}
      {connectionState?.status === 'bad_session' && (
        <div className="mb-4 rounded-lg bg-yellow-50 border border-yellow-200 p-3 dark:border-yellow-700 dark:bg-yellow-950/40">
          <p className="text-sm text-yellow-700 dark:text-yellow-200">⚠️ La sesión anterior era inválida.</p>
        </div>
      )}
      {connectionState?.status === 'connection_replaced' && (
        <div className="mb-4 rounded-lg bg-yellow-50 border border-yellow-200 p-3 dark:border-yellow-700 dark:bg-yellow-950/40">
          <p className="text-sm text-yellow-700 dark:text-yellow-200">⚠️ La conexión fue reemplazada desde otro dispositivo.</p>
        </div>
      )}
      
      {/* /// Oculta el QR vencido para evitar que se intente escanear. */}
      <div className="mx-auto flex h-[205px] w-[205px] max-w-full items-center justify-center"> {/* /// Reserva el mismo espacio al vencer y renovar el QR para evitar saltos en el dashboard. */}
        {qrData?.image && timeRemaining > 0 ? (
          <>
            <img src={qrData.image} alt="WhatsApp QR" className="mx-auto h-auto w-full max-h-full" /> {/* /// Muestra el QR al 80% de sus 256 px originales. */}
          </>
        ) : (
          <p className="text-center text-slate-600 dark:text-slate-300">
            {qrData?.image
              ? 'Este QR venció. Espera a que aparezca uno nuevo.'
              : 'Generando código...'}
          </p>
        )}
      </div>
      <div className="mt-2 flex h-5 items-center justify-center"> {/* /// Mantiene reservado el espacio del contador aunque el QR venza. */}
        {qrData?.image && timeRemaining > 0 && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Expira en {timeRemaining}s
          </p>
        )}
      </div>
    </div>
  );
};