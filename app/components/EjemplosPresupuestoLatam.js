"use client";
import { useState } from "react";

const BASE = "/ejemplos/presupuesto-latam";

export const ejemplosPresupuestoLatam = [
  { id: "peru", pais: "Perú", formato: "Formato S10 (partidas, APU, insumos, fórmula polinómica D.S. 011-79-VC)", archivo: "Presupuesto_Peru_S10_OBRA_EDU_CASCO.xlsx" },
  { id: "ecuador", pais: "Ecuador", formato: "Tabla de cantidades y APU SERCOP (M+N+O+P), indirectos, fórmula polinómica", archivo: "Presupuesto_Ecuador_OBRA_EDU_CASCO.xlsx" },
  { id: "argentina", pais: "Argentina", formato: "Cómputo y presupuesto, análisis de precios costo-costo, coeficiente resumen, redeterminación", archivo: "Presupuesto_Argentina_OBRA_EDU_CASCO.xlsx" },
  { id: "chile", pais: "Chile", formato: "Presupuesto itemizado, APU, gastos generales, utilidades, IVA y reajuste", archivo: "Presupuesto_Chile_OBRA_EDU_CASCO.xlsx" },
  { id: "bolivia", pais: "Bolivia", formato: "Formularios B-1 (presupuesto), B-2 (APU) y B-3 (precios elementales)", archivo: "Presupuesto_Bolivia_OBRA_EDU_CASCO.xlsx" },
  { id: "mexico", pais: "México", formato: "Catálogo de conceptos, análisis de precios unitarios, explosión de insumos y ajuste de costos", archivo: "Presupuesto_Mexico_OBRA_EDU_CASCO.xlsx" },
  { id: "guatemala", pais: "Guatemala", formato: "Cuadro de cantidades, integración de precios unitarios, factor de indirectos y fluctuación", archivo: "Presupuesto_Guatemala_OBRA_EDU_CASCO.xlsx" },
];

export default function EjemplosPresupuestoLatam({ compacto = false }) {
  const [id, setId] = useState("peru");
  const actual = ejemplosPresupuestoLatam.find((e) => e.id === id);
  return (
    <div className={`rounded-2xl border border-emerald-500/30 bg-black/50 ${compacto ? "p-3" : "p-4 sm:p-5"} space-y-3 max-w-xl`}>
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-emerald-400 text-base">download</span>
        <span className="text-[11px] font-mono font-black uppercase tracking-widest text-emerald-300">Descargar ejemplo en Excel por país</span>
      </div>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="País del ejemplo">
        {ejemplosPresupuestoLatam.map((e) => (
          <button
            key={e.id}
            type="button"
            role="tab"
            aria-selected={id === e.id}
            onClick={() => setId(e.id)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider border transition-colors ${
              id === e.id
                ? "bg-emerald-500 text-slate-950 border-emerald-400"
                : "bg-slate-900 text-slate-300 border-slate-700 hover:border-emerald-500/60 hover:text-white"
            }`}
          >
            {e.pais}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-300 leading-relaxed">
        <strong className="text-white">{actual.pais}:</strong> {actual.formato}. Mismo proyecto (edificio educativo, estructura y casco) presentado con la estructura, hojas y encabezados de cada país, con fórmulas vivas.
      </p>
      <a
        href={`${BASE}/${actual.archivo}`}
        download
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-md hover:scale-[1.02]"
      >
        <span className="material-symbols-outlined text-sm">table_view</span>
        Descargar ejemplo de {actual.pais} (.xlsx)
      </a>
    </div>
  );
}
