"use client";
import RouteGuard from "@/app/dashboard/components/RouteGuard";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { setCookie, getCookie, deleteCookie } from "cookies-next";
import user_service from "../users/services/user.service";
import Swal from "sweetalert2";
import auth_service from "../users/services/auth.service";
import {
  Search,
  Eye,
  ToggleLeft,
  Trash2,
  Loader2,
  Filter,
  Download,
  RefreshCw,
  Mail,
  Phone,
  User,
  X,
} from "lucide-react";
import Pagination1 from "../components/Pagination1";

import url from "../../../api/url";

const URL_API = `${url}/api/contactanos`;
const ROW_HEIGHT = 65;
const RESERVED_HEIGHT = 330;
const MIN_ITEMS = 10;
const MAX_ITEMS = 50;

function calcItemsPerPage() {
  const available = window.innerHeight - RESERVED_HEIGHT;
  return Math.min(
    MAX_ITEMS,
    Math.max(MIN_ITEMS, Math.floor(available / ROW_HEIGHT)),
  );
}
export default function Page() {
  const searchParams = useSearchParams();
  const currentPage = searchParams.get("page") || 1;
  const [data, setData] = useState([]);

  const [itemsPerPage, setItemsPerPage] = useState(null);

  useEffect(() => {
    setItemsPerPage(calcItemsPerPage());
  }, []);
  const [filteredData, setFilteredData] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const router = useRouter();

  async function fetchContacts(page = 1, isManualRefresh = false) {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await axios.get(
        `${URL_API}?page=${page}&per_page=${itemsPerPage}`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        },
      );

      const pageData = response.data.data || [];

      setData(pageData);
      setFilteredData(pageData);

      // Metadatos de paginación directa de Laravel
      const lastPage =
        response.data.last_page ?? response.data.meta?.last_page ?? 1;
      const total =
        response.data.total ?? response.data.meta?.total ?? pageData.length;

      setTotalPages(lastPage);
      if (typeof setTotalRecords === "function") {
        setTotalRecords(total);
      }
    } catch (error) {
      console.error("Error al obtener los datos:", error.message);

      if (error.response && error.response.status === 401) {
        Swal.fire({
          title: "Sesión Expirada",
          text: "Por favor, inicia sesión nuevamente.",
          icon: "warning",
          confirmButtonText: "OK",
        }).then(() => {
          deleteCookie("contacto");
          user_service.logoutClient(router);
        });
      }
    } finally {
      if (isManualRefresh) {
        setIsRefreshing(false);
      } else {
        setIsLoading(false);
      }
    }
  }

  function formatearFecha(fecha) {
    if (!fecha) return "-";
    const fechaTexto = String(fecha).replace("T", " ");
    const [parteFecha, parteHora] = fechaTexto.split(" ");

    if (!parteFecha) return "-";
    const [anio, mes, dia] = parteFecha.split("-");

    if (!anio || !mes || !dia) return fecha;
    const hora = parteHora ? parteHora.substring(0, 5) : "";

    return `${dia}/${mes}/${anio}${hora ? ` ${hora}` : ""}`;
  }

  async function deleteContact(id) {
    try {
      const response = await axios.delete(`${URL_API}/${id}`, {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });

      if (response.status === 200) {
        Swal.fire({
          title: "Eliminado",
          text: "El mensaje ha sido eliminado exitosamente.",
          icon: "success",
          confirmButtonText: "OK",
        });
        fetchContacts(currentPage);
      } else {
        Swal.fire({
          title: "Error",
          text: "No se pudo eliminar el mensaje.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        Swal.fire({
          title: "Sesión Expirada",
          text: "Por favor, inicia sesión nuevamente.",
          icon: "warning",
          confirmButtonText: "OK",
        }).then(() => {
          deleteCookie("contacto");
          user_service.logoutClient(router);
        });
      } else {
        Swal.fire({
          title: "Error",
          text: "Ocurrió un error inesperado.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    }
  }

  function confirmarEliminacion(id) {
    Swal.fire({
      title: "¿Estás seguro en eliminar este registro?",
      text: "¡No podrás revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteContact(id);
      }
    });
  }

  function confirmarCambiarEstado(id, nuevoEstado) {
    Swal.fire({
      title: `¿Cambiar estado de mensaje a ${nuevoEstado == 0 ? "Pendiente" : "Atendido"}?`,
      text: "¡Puedes cambiarlo después nuevamente!",
      icon: "info",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, cambiar",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        cambiarEstado(id, nuevoEstado);
      }
    });
  }

  async function cambiarEstado(id, nuevoEstado) {
    try {
      const response = await axios.put(
        `${URL_API}/${id}`,
        { estado: nuevoEstado },
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      );
      if (response.status === 200) {
        Swal.fire({
          title: "Estado Cambiado",
          text: `El estado del mensaje se cambio a ${nuevoEstado == 0 ? "Pendiente" : "Atendido"}`,
          icon: "success",
          confirmButtonText: "OK",
        });
        fetchContacts(currentPage);
      } else {
        Swal.fire({
          title: "Error",
          text: "No se pudo cambiar el estado del mensaje.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        Swal.fire({
          title: "Sesión Expirada",
          text: "Por favor, inicia sesión nuevamente.",
          icon: "warning",
          confirmButtonText: "OK",
        }).then(() => {
          deleteCookie("contacto");
          user_service.logoutClient(router);
        });
      } else {
        Swal.fire({
          title: "Error",
          text: "Ocurrió un error inesperado.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    }
  }

  async function visualizar(id) {
    try {
      const response = await axios.get(`${URL_API}/${id}`, {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });
      if (response.status === 200 && response.data) {
        setCookie("contacto", JSON.stringify(response.data.data), {
          maxAge: 30 * 24 * 60 * 60,
          path: "/",
        });
        router.push(`./view/`);
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 404) {
          Swal.fire({
            title: "No Encontrado",
            text: "El contacto no existe en la base de datos.",
            icon: "warning",
            confirmButtonText: "OK",
          });
        } else if (error.response.status === 401) {
          Swal.fire({
            title: "Sesión Expirada",
            text: "Por favor, inicia sesión nuevamente.",
            icon: "warning",
            confirmButtonText: "OK",
          });
          deleteCookie("contacto");
          router.push("/login");
        } else {
          Swal.fire({
            title: "Error",
            text: "Ocurrió un error al obtener los datos.",
            icon: "error",
            confirmButtonText: "OK",
          });
        }
      } else {
        Swal.fire({
          title: "Error de conexión",
          text: "No se pudo conectar con el servidor.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    }
  }

  useEffect(() => {
    if (itemsPerPage === null) return;
    fetchContacts(currentPage);
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredData(data);
    } else {
      // Ignora tildes y mayúsculas en ambos lados
      const norm = (s) =>
        String(s || "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
      const termino = norm(searchTerm);

      const filtered = data.filter(
        (contacto) =>
          norm(`${contacto.nombre || ""} ${contacto.apellido || ""}`).includes(
            termino,
          ) ||
          norm(contacto.detalle_reclamacion).includes(termino) ||
          String(contacto.id_contactanos || "").includes(termino),
      );
      setFilteredData(filtered);
    }
  }, [searchTerm, data]);

  const exportToCSV = () => {
    if (filteredData.length === 0) {
      Swal.fire({
        title: "Sin datos",
        text: "No hay datos para exportar",
        icon: "info",
        confirmButtonText: "OK",
      });
      return;
    }
    const headers = [
      "ID",
      "Fecha",
      "Cliente",
      "Motivo de contacto",
      "Mensaje",
      "Estado",
    ];

    const csvData = filteredData.map((contacto) => [
      contacto.id_contactanos,
      contacto.fecha,
      `${contacto.nombre || ""} ${contacto.apellido || ""}`.trim(),
      contacto.detalle_reclamacion || "-",
      contacto.mensaje || "-",
      contacto.estado ? "Atendido" : "Pendiente",
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "contactos.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const ContactCard = ({ contacto }) => (
    <div className="bg-white rounded-lg shadow-md p-4 mb-3 border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="bg-blue-100 rounded-full p-2 dark:bg-blue-900">
            <span className="font-bold text-blue-600 dark:text-blue-300 text-sm">
              #{contacto.id_contactanos}
            </span>
          </div>
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            contacto.estado
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
          }`}
        >
          {contacto.estado ? "Atendido" : "Pendiente"}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2">
          <User size={14} className="text-gray-400" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">Cliente:</span> {contacto.nombre}{" "}
            {contacto.apellido}
          </span>
        </div>

        <div>
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Fecha
          </span>
          <p className="text-sm text-gray-700 dark:text-gray-200">
            {formatearFecha(contacto.fecha_hora)}
          </p>
        </div>

        <div>
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Motivo de contacto
          </span>

          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {contacto.detalle_reclamacion || "-"}
          </p>
        </div>

        <div>
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Mensaje
          </span>

          <p className="text-sm text-gray-700 dark:text-gray-200 break-words">
            {contacto.mensaje || "-"}
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
        {/* Visualizar */}
        <button
          onClick={() => visualizar(contacto.id_contactanos)}
          title="Visualizar"
          className="p-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors dark:bg-amber-900/20 dark:text-amber-400"
        >
          <Eye size={18} />
        </button>

        {/* Cambiar estado */}
        <button
          onClick={() =>
            confirmarCambiarEstado(
              contacto.id_contactanos,
              contacto.estado ? 0 : 1,
            )
          }
          title={`Cambiar a ${contacto.estado ? "Pendiente" : "Atendido"}`}
          className={`p-2 rounded-lg transition-colors ${
            contacto.estado
              ? "bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400"
              : "bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400"
          }`}
        >
          <ToggleLeft size={18} />
        </button>

        {/* Eliminar */}
        {auth_service.hasRole("administrador") && (
          <button
            onClick={() => confirmarEliminacion(contacto.id_contactanos)}
            title="Eliminar"
            className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors dark:bg-red-900/20 dark:text-red-400"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );

  const perPage = itemsPerPage ?? MIN_ITEMS;
  const paginatedData = filteredData.slice(
    (Number(currentPage) - 1) * perPage,
    Number(currentPage) * perPage,
  );

  return (
    <RouteGuard>
    <main className="p-3 sm:p-4 md:p-6 flex flex-col w-full min-h-full bg-gray-50 dark:bg-gray-900">
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-6 dark:bg-gray-800 dark:text-white">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
            Gestión de Mensajes de Contacto
          </h1>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-[325px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por cliente, motivo o ID..."
                className="pl-10 pr-9 py-2 w-full rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 top-1/2 z-10 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-200"
                  aria-label="Limpiar búsqueda"
                  title="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg border border-green-100 hover:bg-green-100 transition-colors dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/40 dark:hover:bg-green-900/40"
                title="Exportar a CSV"
              >
                <Download size={18} />
                <span className="hidden sm:inline">Exportar</span>
              </button>

              <button
                onClick={() => fetchContacts()}
                disabled={isRefreshing}
                className={`flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/40 dark:hover:bg-blue-900/40 ${
                  isRefreshing ? "opacity-70 cursor-not-allowed" : ""
                }`}
                title="Actualizar datos"
              >
                {isRefreshing ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <RefreshCw size={18} />
                )}
                <span className="hidden sm:inline">Actualizar</span>
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-10 w-10 text-[#0d6fdc] animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Cargando contactos...</p>
          </div>
        ) : (
          <>
            {/* Cards para móvil (block en móvil, hidden en desktop) */}
            <div className="block md:hidden space-y-3">
              {paginatedData.length > 0 ? (
                paginatedData.map((contacto) => (
                  <ContactCard
                    key={contacto.id_contactanos}
                    contacto={contacto}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16">
                  <Filter className="h-12 w-12 text-gray-300 mb-3" />
                  <p className="text-gray-500 font-medium mb-1">
                    No hay datos disponibles
                  </p>
                  {searchTerm && (
                    <p className="text-gray-400 text-sm">
                      No se encontraron resultados para "{searchTerm}"
                    </p>
                  )}
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="mt-3 text-[#0d6fdc] text-sm font-medium hover:underline"
                    >
                      Limpiar búsqueda
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Tabla para desktop (hidden en móvil, block en desktop) */}
            <div className="hidden md:block overflow-x-auto rounded-lg bg-white shadow-sm dark:bg-gray-800">
              <table className="w-full">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-medium">ID</th>
                    <th className="px-6 py-4 text-left font-medium">
                      Fecha y hora
                    </th>
                    <th className="px-6 py-4 text-left font-medium">Cliente</th>
                    <th className="px-6 py-4 text-left font-medium">
                      Motivo de contacto
                    </th>
                    <th className="px-6 py-4 text-left font-medium">Mensaje</th>
                    <th className="px-6 py-4 text-center font-medium">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-center font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedData.length > 0 ? (
                    paginatedData.map((contacto, index) => {
                      const iniciales =
                        (contacto.nombre?.charAt(0) || "") +
                        (contacto.apellido?.charAt(0) || "");

                      return (
                        <tr
                          key={contacto.id_contactanos}
                          className={
                            index % 2 === 0
                              ? "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800"
                              : "bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600"
                          }
                        >
                          <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">
                            {contacto.id_contactanos}
                          </td>
                          <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                            {formatearFecha(contacto.fecha_hora)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shrink-0">
                                <span className="text-white text-xs font-medium">
                                  {iniciales}
                                </span>
                              </div>
                              <div className="truncate">
                                <div className="text-gray-900 dark:text-white font-medium truncate">
                                  {contacto.nombre} {contacto.apellido}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                            {contacto.detalle_reclamacion || "-"}
                          </td>
                          <td className="px-6 py-4 text-gray-700 dark:text-gray-300 max-w-xs">
                            <span
                              className="block truncate"
                              title={contacto.mensaje || ""}
                            >
                              {contacto.mensaje || "-"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                contacto.estado
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                  : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                              }`}
                            >
                              {contacto.estado ? "Atendido" : "Pendiente"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center gap-1">
                              {/* Botón Visualizar */}
                              <button
                                onClick={() =>
                                  visualizar(contacto.id_contactanos)
                                }
                                title="Visualizar"
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors"
                              >
                                <Eye size={16} />
                              </button>

                              {/* Botón Cambiar Estado */}
                              <button
                                onClick={() =>
                                  confirmarCambiarEstado(
                                    contacto.id_contactanos,
                                    contacto.estado ? 0 : 1,
                                  )
                                }
                                title={`Cambiar a ${contacto.estado ? "Pendiente" : "Atendido"}`}
                                className={`p-2 rounded-full transition-colors ${
                                  contacto.estado
                                    ? "text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                                    : "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                                }`}
                              >
                                <ToggleLeft size={16} />
                              </button>

                              {/* Botón Eliminar */}
                              {auth_service.hasRole("administrador") && (
                                <button
                                  onClick={() =>
                                    confirmarEliminacion(
                                      contacto.id_contactanos,
                                    )
                                  }
                                  title="Eliminar"
                                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-6 py-16 text-center bg-white dark:bg-gray-900"
                      >
                        <div className="flex flex-col items-center">
                          <Filter className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
                          <p className="text-gray-500 dark:text-gray-400 font-medium mb-1">
                            No hay datos disponibles
                          </p>
                          {searchTerm && (
                            <>
                              <p className="text-gray-400 dark:text-gray-500 text-sm">
                                No se encontraron resultados para "{searchTerm}"
                              </p>
                              <button
                                onClick={() => setSearchTerm("")}
                                className="mt-3 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
                              >
                                Limpiar búsqueda
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination1
              filteredData={filteredData}
              currentPage={currentPage}
              totalPages={totalPages}
              itemsPerPage={itemsPerPage ?? MIN_ITEMS}
            />
          </>
        )}
      </div>
    </main>
    </RouteGuard>
  );
}
