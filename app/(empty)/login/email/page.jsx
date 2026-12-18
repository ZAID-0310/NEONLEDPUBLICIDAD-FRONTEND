'use client';

import axios from 'axios';
import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import url from '../../../../api/url';

const URL_API = `${url}/api/reset_password`;
const GENERIC_SUCCESS_MSG =
    'Si el correo existe en nuestro sistema, te enviamos un enlace para restablecer tu contraseña (revisa también tu carpeta de spam).';

export default function Page() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); 
    const router = useRouter();
    const timeoutRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const handleChange = (e) => {
        setEmail(e.target.value);
        if (status) setStatus(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanEmail = email.trim();

        if (!cleanEmail) {
            setStatus({
                type: 'error',
                message: 'Por favor ingresa tu correo electrónico.',
            });
            return;
        }

        setLoading(true);
        setStatus(null);

        try {
            await axios.post(URL_API, { email: cleanEmail });
            setStatus({
                type: 'success',
                message: GENERIC_SUCCESS_MSG,
            });

            timeoutRef.current = setTimeout(() => {
                router.push('/login');
            }, 3000);
        } catch (error) {
            const httpStatus = error.response?.status;
            if (httpStatus === 400 || httpStatus === 404) {
                setStatus({
                    type: 'success',
                    message: GENERIC_SUCCESS_MSG,
                });
            } else {
                setStatus({
                    type: 'error',
                    message: 'Hubo un problema al procesar la solicitud. Intenta de nuevo.',
                });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                <h1 className="text-2xl font-bold text-blue-700 text-center mb-2">
                    Restablecimiento de Contraseña
                </h1>
                <p className="text-gray-600 text-center text-sm mb-6">
                    Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        <label htmlFor="reset-email" className="block text-sm font-medium text-gray-700 mb-1">
                            Correo electrónico
                        </label>
                        <input
                            id="reset-email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={handleChange}
                            placeholder="correo@ejemplo.com"
                            aria-describedby={status ? 'reset-feedback' : undefined}
                            aria-invalid={status?.type === 'error'}
                            className={`w-full p-3 border rounded-md focus:outline-none focus:ring-2 ${
                                status?.type === 'error'
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                            }`}
                        />

                        {status && (
                            <p
                                id="reset-feedback"
                                role="status"
                                className={`mt-2 text-sm ${
                                    status.type === 'success' ? 'text-green-700' : 'text-red-600'
                                }`}
                            >
                                {status.message}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 disabled:opacity-60 transition flex justify-center items-center font-medium"
                    >
                        {loading ? (
                            <span
                                aria-label="Enviando"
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