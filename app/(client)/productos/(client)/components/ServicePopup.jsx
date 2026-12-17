'use client';

import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import url from '@/api/url';

const URL_API = `${url}/api/modales`;

// MOCK con todos los campos (desktop + mobile independientes)
const MOCK_CONFIG = {
  title_text:         'OBTÉN UNA COTIZACIÓN ¡GRATIS!',
  button_text:        'HAZLO YA',

  // Desktop
  title_color:        '#FFFFFF',
  button_color:       '#F97316',
  service_color:      '#1E3A5F',
  service_color_2:    '#0F2340',
  gradient_direction: 'to bottom',
  trigger_time:       8,
  left_image_url:     null,
  left_opacity:       85,
  left_alt:           '',
  right_image_url:    null,
  right_opacity:      100,
  right_alt:          '',

  // Mobile
  mobile_title_color:        '#FFFFFF',
  mobile_button_color:       '#F97316',
  mobile_service_color:      '#1E3A5F',
  mobile_service_color_2:    '#0F2340',
  mobile_gradient_direction: 'to bottom',
  mobile_trigger_time:       8,
  mobile_image_url:          null,
  mobile_opacity:            100,
  mobile_alt:                '',
};

const getBg = (c, isMobile) =>
  isMobile
    ? (c.mobile_service_color_2 && c.mobile_service_color_2 !== c.mobile_service_color
        ? `linear-gradient(${c.mobile_gradient_direction || 'to bottom'}, ${c.mobile_service_color}, ${c.mobile_service_color_2})`
        : c.mobile_service_color)
    : (c.service_color_2 && c.service_color_2 !== c.service_color
        ? `linear-gradient(${c.gradient_direction || 'to bottom'}, ${c.service_color}, ${c.service_color_2})`
        : c.service_color);

function StatusAutoCloseModal({ statusModal, buttonColor, onClose }) {
  const [shrink, setShrink] = useState(false);

  useEffect(() => {
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setShrink(true);
      });
    });

    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      clearTimeout(timer);
    };
  }, [onClose]);

  const barColor = buttonColor || '#F97316';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white text-slate-800 shadow-2xl"
      >
        <div className="p-6">
          <h3 className="text-lg font-extrabold">{statusModal.title}</h3>
          <p className="mt-2 text-sm text-slate-600">{statusModal.message}</p>
        </div>

        <div className="h-2 w-full bg-slate-200 overflow-hidden">
          <div
            className="h-full ease-linear"
            style={{
              width: shrink ? '0%' : '100%',
              backgroundColor: barColor,
              transitionProperty: 'width',
              transitionDuration: '3000ms',
              transitionTimingFunction: 'linear',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ServicePopup({ idProducto, productoName }) {
  const [open,    setOpen]    = useState(false);
  const [config,  setConfig]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusModal, setStatusModal] = useState({
    open: false,
    type: 'success',
    title: '',
    message: '',
  });

  const [formData, setFormData] = useState({
    nombre:      '',
    telefono:    '',
    correo:      '',
    id_producto: idProducto,
  });

  const validateForm = () => {
  const newErrors = {};
  const nombre = formData.nombre.trim();
  const telefono = formData.telefono.trim();
  const correo = formData.correo.trim();

  if (!nombre) {
    newErrors.nombre = 'El nombre es obligatorio.';
  } else if (nombre.length < 3) {
    newErrors.nombre = 'El nombre debe tener al menos 3 caracteres.';
  }

  const telefonoLimpio = formData.telefono.replace(/\D/g, '');

 if (!telefonoLimpio) {
  newErrors.telefono = 'El teléfono es obligatorio.';
} else {
  const mensajesTelefono = [];

  if (!telefonoLimpio.startsWith('9')) {
    mensajesTelefono.push('El primer dígito debe empezar por 9.');
  }

  if (telefonoLimpio.length !== 9) {
    mensajesTelefono.push('El número debe tener exactamente 9 dígitos.');
  }

  if (mensajesTelefono.length > 0) {
    newErrors.telefono = 'El primer dígito debe empezar por 9 y el número debe tener exactamente 9 dígitos. ';
  }
}
  if (!correo) {
    newErrors.correo = 'El correo es obligatorio.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    newErrors.correo = 'Ingresa un correo electrónico válido.';
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData((prev) => ({ ...prev, [name]: value }));

  if (errors[name]) {
    setErrors((prev) => ({ ...prev, [name]: '' }));
  }
};

  

  const closeStatusModal = useCallback(() => {
    setStatusModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handleSubmitSuccessOrError = (status) => {
    setOpen(false);

    if (status === 201) {
      setStatusModal({
        open: true,
        type: 'success',
        title: '¡Enviado!',
        message: 'Nos pondremos en contacto contigo pronto.',
      });
      setFormData({ nombre: '', telefono: '', correo: '', id_producto: idProducto });
    } else if (status === 429) {
      setStatusModal({
        open: true,
        type: 'warning',
        title: 'Límite alcanzado',
        message: 'Has realizado demasiados envíos en poco tiempo. Espera un minuto e inténtalo de nuevo.',
      });
    } else {
      setStatusModal({
        open: true,
        type: 'error',
        title: 'Error',
        message: 'No se pudo enviar el contacto.',
      });
    }
  };

  // Detectar mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Cargar configuración
  useEffect(() => {
    fetch(`${url}/api/public/popup-configs/producto/${idProducto}`)
      .then(r => r.json())
      .then(d => { if (d.success) setConfig(d.data); else setConfig(MOCK_CONFIG); })
      .catch(() => setConfig(MOCK_CONFIG));
  }, [idProducto]);

  // Timer de aparición — usa trigger_time independiente según dispositivo
  useEffect(() => {
    if (!config) return;
    const tiempo = isMobile
      ? (config.mobile_trigger_time ?? config.trigger_time ?? 8)
      : (config.trigger_time ?? 8);
    const timer = setTimeout(() => setOpen(true), tiempo * 1000);
    return () => clearTimeout(timer);
  }, [config, isMobile]);

  

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validateForm()) {
    return;
  }

  setLoading(true);
  try {
    const response = await axios.post(
      URL_API,
      {
        nombre:      formData.nombre.trim(),
        telefono:    formData.telefono.trim(),
        correo:      formData.correo.trim(),
        id_producto: Number(idProducto),
      },
      {
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      }
    );

    setFormData({ nombre: '', telefono: '', correo: '' });
    setErrors({});
    handleSubmitSuccessOrError(response.status);
  } catch (err) {
    console.error(err);
    const status = err?.response?.status ?? 500;
    const apiErrors = err?.response?.data?.errors;

    if (status === 422 && apiErrors) {
      const mappedErrors = {};
      Object.keys(apiErrors).forEach((key) => {
        mappedErrors[key] = apiErrors[key][0];
      });
      setErrors(mappedErrors);
      return;
    }

    handleSubmitSuccessOrError(status);
  } finally {
    setLoading(false);
  }
};


  const activeConfig = config || MOCK_CONFIG;

  // Colores independientes según dispositivo
  const titleColor  = isMobile ? (activeConfig.mobile_title_color  || activeConfig.title_color)  : activeConfig.title_color;
  const buttonColor = isMobile ? (activeConfig.mobile_button_color || activeConfig.button_color)  : activeConfig.button_color;
  const bg          = getBg(activeConfig, isMobile);

  const leftImg   = activeConfig.left_image_url;
  const rightImg  = activeConfig.right_image_url;
  const mobileImg = activeConfig.mobile_image_url;

  const hasRightBg  = !!rightImg  && !isMobile;
  const hasMobileBg = !!mobileImg && isMobile;

  const leftAlt   = activeConfig.left_alt   || productoName || '';
  const rightAlt  = activeConfig.right_alt  || productoName || '';
  const mobileAlt = activeConfig.mobile_alt || productoName || '';


  

  return (
    <>
    {open && config && (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative rounded-2xl overflow-hidden shadow-xl border border-white/10 flex items-stretch w-[680px] max-w-[92%] text-white"
        style={{ background: bg, minHeight: 300 }}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 z-50 w-8 h-8 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center text-white font-bold text-sm transition"
          aria-label="Cerrar"
        >
          ✕
        </button>

        {/* Imagen izquierda — solo desktop */}
        {leftImg && !isMobile && (
          <div className="hidden md:flex relative w-56 flex-shrink-0 overflow-hidden z-10">
            <img src={leftImg} alt={leftAlt} title={config.left_alt || ''}
              className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-white"
              style={{ opacity: (100 - config.left_opacity) / 100 }} />
            <div className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.12) 55%, transparent 100%)' }} />
            {productoName && (
              <div className="absolute bottom-0 left-0 right-0 px-4 pb-5 z-10">
                <p className="text-white font-extrabold uppercase leading-tight"
                  style={{ fontSize: '0.9rem', letterSpacing: '0.05em', textShadow: '0 2px 10px rgba(0,0,0,0.95)', lineHeight: 1.2 }}>
                  {productoName}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Panel del form */}
        <div className="relative z-10 flex-1 flex flex-col justify-center gap-5 p-7">

          {/* Fondo imagen desktop (derecha) */}
          {hasRightBg && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img src={rightImg} alt={rightAlt} title={config.right_alt || ''}
                className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-white"
                style={{ opacity: (100 - config.right_opacity) / 100 }} />
            </div>
          )}

          {/* Fondo imagen mobile */}
          {hasMobileBg && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img src={mobileImg} alt={mobileAlt} title={config.mobile_alt || ''}
                className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-white"
                style={{ opacity: (100 - config.mobile_opacity) / 100 }} />
            </div>
          )}

          {/* Contenido */}
          <div className="relative z-10 flex flex-col gap-5">
            <p className="text-2xl font-extrabold text-center leading-tight pr-6"
              style={{ color: titleColor }}>
              {config.title_text}
            </p>

            <form className="flex flex-col gap-3" onSubmit={handleSubmit} noValidate>
              {[
                { name: 'nombre',   label: 'Nombre',   type: 'text',  placeholder: 'Tu nombre completo' },
                { name: 'telefono', label: 'Teléfono', type: 'tel',   placeholder: 'Ej. 987654321' },
                { name: 'correo',   label: 'Correo',   type: 'email', placeholder: 'tu@correo.com' },
              ].map(({ name, label, type, placeholder }) => (
                <div key={name} className="flex flex-col gap-1">
                  <label className="font-semibold text-sm" style={{ color: titleColor }}>
                    {label}
                  </label>
                  <input
                    name={name}
                    type={type}
                    maxLength={name === 'telefono' ? 9 : undefined}
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className={`w-full rounded-full bg-white text-slate-800 text-sm px-4 py-2.5 outline-none transition placeholder-slate-400 ${
                      errors[name]
                        ? 'border-2 border-red-500 focus:ring-2 focus:ring-red-300'
                        : 'border border-transparent focus:ring-2 focus:ring-white/50'
                    }`}
                  />
                  {errors[name] && (
                    <p className="px-2 text-xs font-medium text-red-400">
                      {errors[name]}
                    </p>
                  )}
                </div>
                  ))}
                  

              <input type="hidden" name="id_producto" value={idProducto} readOnly />

              <button
                type="submit" disabled={loading}
                className="mt-1 w-full rounded-full py-3 text-base font-extrabold text-white transition hover:brightness-110 active:scale-95"
                style={{ backgroundColor: buttonColor }}
              >
                {loading
                  ? <Loader2 className="animate-spin h-5 w-5 mx-auto" />
                  : config.button_text
                }
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )}


  {statusModal.open && (
        <StatusAutoCloseModal
          statusModal={statusModal}
          buttonColor={buttonColor}
          onClose={closeStatusModal}
        />
      )}
    </>
  );
}