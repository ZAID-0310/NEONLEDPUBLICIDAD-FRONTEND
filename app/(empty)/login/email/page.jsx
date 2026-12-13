'use client';

import axios from 'axios';
import Link from 'next/link'; // CAMBIO: Se usa Link de Next.js en vez de <a> para navegación SPA sin recarga completa
import React, { useEffect, useRef, useState } from 'react'; // CAMBIO: Se importan useEffect y useRef para controlar el timeout
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import url from '../../../../api/url';

const URL_API = `${url}/api/reset_password`;

export default function Page() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const timeoutRef = useRef(null); // CAMBIO: Guarda el ID del timeout para poder limpiarlo si el componente se desmonta

    // CAMBIO: Limpia el temporizador pendiente si el usuario sale de la vista antes de los 3 segundos
    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanEmail = email.trim(); // CAMBIO: Se guarda el correo limpio una sola vez para enviarlo sin espacios extra

        if (!cleanEmail) {
            Swal.fire('Error', 'Por favor ingresa tu correo electrónico', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(URL_API, { email: cleanEmail });

            await Swal.fire({
                title: 'Revisa tu correo (y tu carpeta de spam)',
                // CAMBIO: Mensaje genérico de respaldo para no revelar si el correo existe o no en el sistema
                text:
                    response.data?.message ||
                    'Si el correo existe en nuestro sistema, te enviamos un enlace para restablecer tu contraseña.',
                icon: 'success',
                timer: 3000,
                showConfirmButton: false,
            });

            timeoutRef.current = setTimeout(() => {
                router.push('/login');
            }, 3000);
        } catch (error) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Hubo un problema, intenta de nuevo',
                'error'
            );
        } finally {
            // CAMBIO: Se usa finally para asegurar que loading vuelva a false tanto en éxito como en error
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4"> {/* CAMBIO: px-4 evita que la tarjeta toque los bordes en pantallas pequeñas */}
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                {/* CAMBIO: Ortografía corregida ("Restablecimiento") */}
                <h1 className="text-2xl font-bold text-blue-700 text-center mb-2">
                    Restablecimiento de Contraseña
                </h1>
                <p className="text-gray-600 text-center text-sm mb-6">
                    Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.
                </p>

                {/* CAMBIO: noValidate evita que el navegador muestre un globo nativo distinto a SweetAlert2 */}
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        {/* CAMBIO: Se añade <label> asociado al input por accesibilidad */}
                        <label htmlFor="reset-email" className="block text-sm font-medium text-gray-700 mb-1">
                            Correo electrónico
                        </label>
                        <input
                            id="reset-email"
                            type="email"
                            autoComplete="email" // CAMBIO: Ayuda al autocompletado del navegador
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="correo@ejemplo.com"
                            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        // CAMBIO: hover:bg-blue-700 mantiene coherencia de color y disabled:opacity-60 da feedback visual
                        className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 disabled:opacity-60 transition flex justify-center items-center font-medium"
                    >
                        {loading ? (
                            <span
                                aria-label="Enviando" // CAMBIO: Etiqueta accesible para lectores de pantalla durante la carga
                                className="animate-spin h-5 w-5 border-4 border-white border-t-transparent rounded-full"
                            />
                        ) : (
                            'Enviar'
                        )}
                    </button>
                </form>

                <div className="text-center mt-5">
                    <Link href="/login" className="text-sm text-blue-600 hover:underline">
                        ← Volver al login
                    </Link>
                </div>
            </div>
        </div>
    );
}

