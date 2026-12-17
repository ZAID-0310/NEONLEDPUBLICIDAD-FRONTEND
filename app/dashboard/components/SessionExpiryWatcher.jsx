"use client";
import { useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { getCookie } from "cookies-next";
import url from "@/api/url";
import auth_service from "../users/services/auth.service";

const API_BASE = `${url}/api`;
const CHECK_INTERVAL_MS = 15000;

const isAuthEndpoint = (requestUrl) => /\/(login|logout)\/?(\?|$)/.test(requestUrl);


export default function SessionExpiryWatcher() {
  useEffect(() => {
    let redirecting = false;

    const expireSession = () => {
      if (redirecting) return;
      redirecting = true;
      auth_service.clearAuthCookies();
      const goToLogin = () => window.location.replace("/login/");
      Swal.fire({
        icon: "warning",
        title: "Sesión expirada",
        text: "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.",
        confirmButtonText: "Iniciar sesión",
        confirmButtonColor: "rgb(17, 87, 211)",
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then(goToLogin, goToLogin);
    };

    // 1) fetch global
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const response = await originalFetch(...args);
      try {
        const input = args[0];
        const requestUrl = typeof input === "string" ? input : input?.url || "";
        if (
          response.status === 401 &&
          requestUrl.startsWith(API_BASE) &&
          !isAuthEndpoint(requestUrl)
        ) {
          expireSession();
        }
      } catch {}
      return response;
    };

    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const requestUrl = error?.config?.url || "";
        if (
          error?.response?.status === 401 &&
          requestUrl.startsWith(API_BASE) &&
          !isAuthEndpoint(requestUrl)
        ) {
          expireSession();
        }
        return Promise.reject(error);
      },
    );

    const interval = setInterval(() => {
      if (!getCookie("token")) expireSession();
    }, CHECK_INTERVAL_MS);

    return () => {
      window.fetch = originalFetch;
      axios.interceptors.response.eject(interceptorId);
      clearInterval(interval);
    };
  }, []);

  return null;
}
