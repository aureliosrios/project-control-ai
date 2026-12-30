"use client";
import { useState, useEffect } from "react";
import { cargarPdf } from "@/lib/pdf";

const CURSOS_ASINCRONICOS = [
  {
    id: "despertar",
    nombre: "El Despertar de la IA en la Gestión de Proyectos de Construcción",
    archivo: "asinc_despertar.pdf",
  },
  {
    id: "forense",
    nombre: "Gestión de Documentos Contractuales en la Gestión de Construcción",
    archivo: "asinc_forense.pdf",
  },
  {
    id: "presupuestos",
    nombre: "Automatización de Presupuestos con IA: Ingeniería de Costos Aumentada",
    archivo: "asinc_presupuestos.pdf",
  },
];

function encodeCertPayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeCertPayload(token) {
  const padded = token.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((token.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export default function VerificarAsincronoPage() {
  const todayIso = new Date().toISOString().split("T")[0];

  const [cursoId, setCursoId] = useState("despertar");
  const [tituloPrefijo, setTituloPrefijo] = useState("Ing.");
  const [nombreAlumno, setNombreAlumno] = useState("");
  const [fechaInput, setFechaInput] = useState(todayIso);
  const [codigoFolio, setCodigoFolio] = useState("");
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [verifiedCert, setVerifiedCert] = useState(null);
  const [qrInvalid, setQrInvalid] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const certToken = params.get("cert");
    if (certToken) {
      try {
        const data = decodeCertPayload(certToken);
        if (data && data.n && data.c) {
          setVerifiedCert(data);
        } else {
          setQrInvalid(true);
        }
      } catch (e) {
        console.error("Error decodificando QR asincrónico:", e);
        setQrInvalid(true);
      }
    }
  }, []);

  const formatearFechaEs = (isoDate) => {
    if (!isoDate) {
      return new Date().toLocaleDateString("es-PE", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
    const d = new Date(isoDate + "T12:00:00");
    return d.toLocaleDateString("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const generarPdf = async (mode = "download") => {
    setErrorMsg("");
    const nombreLimpio = nombreAlumno.trim();
    if (!nombreLimpio) {
      setErrorMsg("Ingresa el nombre completo del alumno.");
      return;
    }

    setLoading(true);
    try {
      const { PDFDocument, rgb, StandardFonts, QRCode } = await cargarPdf();
      const curso = CURSOS_ASINCRONICOS.find((c) => c.id === cursoId) || CURSOS_ASINCRONICOS[0];

      const templateUrl = `https://bpsumudexpywfffcwpun.supabase.co/storage/v1/object/public/academia/${curso.archivo}?t=${Date.now()}`;
      const response = await fetch(templateUrl);
      if (!response.ok) {
        throw new Error(`No se pudo cargar la plantilla ${curso.archivo} desde Supabase.`);
      }

      const pdfDoc = await PDFDocument.load(await response.arrayBuffer());
      const fontB = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontR = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const page1 = pdfDoc.getPages()[0];
      const { width } = page1.getSize();

      const nombreFull = (tituloPrefijo.trim() ? `${tituloPrefijo.trim()} ${nombreLimpio}` : nombreLimpio).toUpperCase();
      const fechaEmision = formatearFechaEs(fechaInput);
      const folioFinal = (codigoFolio.trim() || `ASIN-PCAI-${fechaInput.replaceAll("-", "")}`).toUpperCase();

      // 1. Nombre del alumno con Auto-Fit dinámico y centrado en X=331.5
      let fontSizeName = 21;
      if (nombreFull.length > 28) {
        fontSizeName = Math.max(12, 21 - (nombreFull.length - 28) * 0.45);
      }
      const textWidthName = fontB.widthOfTextAtSize(nombreFull, fontSizeName);
      const xPosName = 331.5 - textWidthName / 2;

      page1.drawText(nombreFull, {
        x: xPosName,
        y: 430,
        size: fontSizeName,
        font: fontB,
        color: rgb(0.98, 0.75, 0.14),
      });

      // 2. Detalle modalidad asincrónica
      const detalle = "con una duración de 12 horas académicas en modalidad asincrónica autogestionada.";
      const dWidth = fontR.widthOfTextAtSize(detalle, 11);
      page1.drawText(detalle, {
        x: width / 2 - dWidth / 2 - 85,
        y: 250,
        size: 11,
        font: fontR,
        color: rgb(0.2, 0.2, 0.2),
      });

      // 3. Firma del instructor (Aurelio Solórzano)
      try {
        const firmaUrl = "https://bpsumudexpywfffcwpun.supabase.co/storage/v1/object/public/Firmas/firma_aurelio_76508.png";
        const fImg = await pdfDoc.embedPng(await (await fetch(firmaUrl)).arrayBuffer());
        page1.drawImage(fImg, { x: 458, y: 116, width: 78, height: 78 });
      } catch (e) {
        console.warn("No se pudo cargar la firma:", e);
      }

      // 4. Instructor y CIP centrados
      const instNombre = "Ing. Aurelio Solórzano Ríos";
      const instCIP = "CIP: 76508";
      page1.drawText(instNombre, { x: 442, y: 76, size: 10, font: fontB });
      page1.drawText(instCIP, {
        x: 442 + fontB.widthOfTextAtSize(instNombre, 10) / 2 - fontR.widthOfTextAtSize(instCIP, 9) / 2,
        y: 66,
        size: 9,
        font: fontR,
      });

      // 5. Fecha de emisión en Página 1
      page1.drawText(`Fecha de emisión: ${fechaEmision}`, {
        x: width - 322,
        y: 47,
        size: 8,
        font: fontR,
        color: rgb(0.3, 0.3, 0.3),
      });

      // 6. Código QR directo de verificación para Recursos Humanos (sin exigir DNI)
      const token = encodeCertPayload({
        n: nombreFull,
        c: curso.nombre,
        f: fechaEmision,
        id: folioFinal,
      });
      const qrUrl = `https://project-control-ai-one.vercel.app/verificar-asincrono?cert=${token}`;
      const qrDataUrl = await QRCode.toDataURL(qrUrl, { margin: 2, width: 400, errorCorrectionLevel: "L" });
      const qrImg = await pdfDoc.embedPng(qrDataUrl);
      page1.drawRectangle({ x: 710, y: 83, width: 88, height: 88, color: rgb(1, 1, 1) });
      page1.drawImage(qrImg, { x: 712, y: 85, width: 84, height: 84 });

      // 7. Página 2: limpiar texto estático previo en la zona de fecha de impartición y estampar la fecha elegida
      if (pdfDoc.getPages().length > 1) {
        const p2 = pdfDoc.getPages()[1];
        const { width: w2 } = p2.getSize();

        p2.drawRectangle({
          x: 100,
          y: 66,
          width: w2 - 200,
          height: 24,
          color: rgb(1, 1, 1),
        });

        const textImparticion = `Modalidad Asincrónica autogestionada. Fecha de culminación: ${fechaEmision}`;
        const twImparticion = fontB.widthOfTextAtSize(textImparticion, 11);
        p2.drawText(textImparticion, {
          x: w2 / 2 - twImparticion / 2,
          y: 77,
          size: 11,
          font: fontB,
          color: rgb(0.2, 0.2, 0.2),
        });

        const emisionP2 = `Fecha de Emisión: ${fechaEmision}`;
        p2.drawText(emisionP2, {
          x: w2 - fontR.widthOfTextAtSize(emisionP2, 8) - 8,
          y: 45,
          size: 8,
          font: fontR,
          color: rgb(0.3, 0.3, 0.3),
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const fileUrl = URL.createObjectURL(blob);

      if (mode === "preview") {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(fileUrl);
      } else {
        const safeName = nombreLimpio
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]+/g, "_")
          .replace(/^_+|_+$/g, "");
        const fileName = `Certificado_Asincronico_${safeName || "PCAI"}.pdf`;

        const link = document.createElement("a");
        link.href = fileUrl;
        link.setAttribute("download", fileName);
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
          try {
            document.body.removeChild(link);
          } catch (e) {}
          URL.revokeObjectURL(fileUrl);
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "Error al generar el certificado.");
    } finally {
      setLoading(false);
    }
  };

  // Vista pública de verificación QR para Recursos Humanos (sin DNI)
  if (qrInvalid) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-sans text-white">
        <div className="max-w-md w-full bg-slate-900/90 border border-red-500/30 rounded-3xl p-8 text-center space-y-4">
          <div className="inline-block px-4 py-1.5 rounded-full bg-red-500/15 text-red-400 text-[11px] font-black uppercase tracking-widest">
            Código QR no válido
          </div>
          <h1 className="text-xl font-black">No se pudo validar el certificado</h1>
          <p className="text-sm text-slate-400">
            El enlace de verificación escaneado está incompleto o alterado.
          </p>
        </div>
      </div>
    );
  }

  if (verifiedCert) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 md:p-8 font-sans">
        <div className="max-w-2xl w-full bg-white text-slate-900 rounded-[36px] p-8 md:p-12 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          <div className="text-center border-b border-slate-100 pb-6 mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 text-emerald-700 rounded-full text-[11px] font-black uppercase tracking-[0.2em] mb-4">
              ✓ Certificado Asincrónico Verificado
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Constancia de Validación Académica
            </h1>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mt-1">
              Project Control AI — Ingeniería Aumentada
            </p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 mb-6 text-sm text-slate-700 leading-relaxed">
            <strong>Declaración Institucional para Recursos Humanos y Entidades Evaluadoras:</strong>{" "}
            Project Control AI certifica que el participante indicado a continuación cursó y completó
            satisfactoriamente el programa de especialización en{" "}
            <strong>modalidad asincrónica autogestionada</strong>, cumpliendo con las{" "}
            <strong>12 horas lectivas</strong> establecidas en su certificado oficial.
          </div>

          <div className="space-y-4">
            <div className="bg-slate-50 p-5 rounded-2xl border-l-4 border-cyan-500">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                Participante Certificado
              </span>
              <span className="text-xl font-black text-slate-900 uppercase">
                {verifiedCert.n}
              </span>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border-l-4 border-cyan-500">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                Programa Académico
              </span>
              <span className="text-base md:text-lg font-bold text-slate-900 uppercase">
                {verifiedCert.c}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-5 rounded-2xl border-l-4 border-cyan-500">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                  Modalidad y Carga Horaria
                </span>
                <span className="text-sm font-bold text-slate-900 block">
                  Asincrónica Autogestionada
                </span>
                <span className="text-xs text-slate-600">
                  12 Horas Lectivas (03h vídeo + 09h manuales)
                </span>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border-l-4 border-cyan-500">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                  Fecha de Culminación / Emisión
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {verifiedCert.f}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between sm:items-end gap-6">
            <div>
              <div className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase mb-1">
                Código de Folio
              </div>
              <div className="text-xs font-bold text-slate-600">
                {verifiedCert.id || "ASIN-PCAI"}
              </div>
            </div>
            <div className="sm:text-right">
              <img
                src="https://bpsumudexpywfffcwpun.supabase.co/storage/v1/object/public/Firmas/firma_aurelio_76508.png"
                alt="Firma Director Académico"
                className="h-14 sm:ml-auto mb-1 object-contain"
              />
              <div className="text-sm font-black text-slate-900 uppercase tracking-tight">
                Ing. Aurelio Solórzano Ríos
              </div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Director Académico • CIP: 76508
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="border-b border-white/10 pb-6">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-cyan-400">
            Project Control AI — Emisión Directa
          </p>
          <h1 className="text-3xl font-black tracking-tight text-white mt-2">
            Emisor de Certificados Asincrónicos
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Genera y descarga directamente certificados de cursos asincrónicos con nombre, fecha y código QR verificable para Recursos Humanos.
          </p>
        </div>

        <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Curso Asincrónico
              </label>
              <select
                value={cursoId}
                onChange={(e) => setCursoId(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                {CURSOS_ASINCRONICOS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Prefijo / Título Profesional (opcional)
              </label>
              <input
                type="text"
                value={tituloPrefijo}
                onChange={(e) => setTituloPrefijo(e.target.value)}
                placeholder="Ej: Ing., Arq., Lic. o dejar vacío"
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Fecha de Emisión / Culminación
              </label>
              <input
                type="date"
                value={fechaInput}
                onChange={(e) => setFechaInput(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Nombre Completo del Alumno *
              </label>
              <input
                type="text"
                value={nombreAlumno}
                onChange={(e) => setNombreAlumno(e.target.value)}
                placeholder="Ej: Juan Carlos Pérez Quispe"
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Código de Verificación / Folio (opcional)
              </label>
              <input
                type="text"
                value={codigoFolio}
                onChange={(e) => setCodigoFolio(e.target.value)}
                placeholder="Se autogenera si se deja vacío (ej: ASIN-PCAI-20261230)"
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => generarPdf("preview")}
              disabled={loading}
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-black uppercase tracking-widest text-white transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Generando..." : "Vista Previa"}
            </button>
            <button
              type="button"
              onClick={() => generarPdf("download")}
              disabled={loading}
              className="px-8 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Generando..." : "Descargar Certificado PDF"}
            </button>
          </div>
        </div>

        {previewUrl && (
          <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Vista Previa del Certificado ({formatearFechaEs(fechaInput)})
              </span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <iframe
              src={previewUrl}
              className="w-full h-[650px] rounded-2xl border border-white/10 bg-white"
              title="Vista previa del certificado asincrónico"
            />
          </div>
        )}
      </div>
    </div>
  );
}
