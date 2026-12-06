"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import catalogo from "@/data/cursos.json";

const { asincronicos, sincronicos } = catalogo;

const rutasConstruccion = {
  A: {
    letra: "A",
    titulo: "Fundamentos Transversales",
    subtitulo: "Para todo profesional en obra",
    colorNombre: "Azul Acero Estructural",
    borderClass: "border-[#4B6A88]",
    borderHover: "hover:border-[#6B8CAE]",
    badgeBg: "bg-[#4B6A88]/20 text-[#C3D3E3] border-[#4B6A88]/60",
    badgeSolid: "bg-[#4B6A88] text-white",
    cardBg: "bg-[#14181d]",
    btnPrimary: "bg-[#4B6A88] hover:bg-[#2563EB] text-white shadow-[0_4px_14px_rgba(75,106,136,0.4)]",
    btnTemario: "border-[#4B6A88]/60 text-slate-200 hover:bg-[#4B6A88]/20 hover:border-[#4B6A88]",
    desc: "IA práctica, digitalización de planos DWG a AutoCAD y herramientas fundamentales para obra.",
    tagColor: "text-[#8FAFD0]"
  },
  B: {
    letra: "B",
    titulo: "Gestión y Control de Proyectos",
    subtitulo: "Planners, residentes y oficina técnica",
    colorNombre: "Ámbar / Amarillo Maquinaria CAT",
    borderClass: "border-[#D97706]",
    borderHover: "hover:border-[#F59E0B]",
    badgeBg: "bg-[#D97706]/20 text-[#FCD34D] border-[#D97706]/60",
    badgeSolid: "bg-[#D97706] text-slate-950 font-black",
    cardBg: "bg-[#140F07]",
    btnPrimary: "bg-[#D97706] hover:bg-[#F59E0B] text-slate-950 font-black shadow-[0_4px_14px_rgba(217,119,6,0.4)]",
    btnTemario: "border-[#D97706]/60 text-slate-200 hover:bg-[#D97706]/20 hover:border-[#D97706]",
    desc: "Del APU al cronograma nivelado en MS Project y Primavera P6 con Last Planner System y EVM.",
    tagColor: "text-[#FBBF24]"
  },
  C: {
    letra: "C",
    titulo: "Especialidades de Ingeniería",
    subtitulo: "Costos, presupuestos y especificaciones",
    colorNombre: "Naranja Industrial de Seguridad",
    borderClass: "border-[#EA580C]",
    borderHover: "hover:border-[#F97316]",
    badgeBg: "bg-[#EA580C]/20 text-[#FDBA74] border-[#EA580C]/60",
    badgeSolid: "bg-[#EA580C] text-white font-black",
    cardBg: "bg-[#160B06]",
    btnPrimary: "bg-[#EA580C] hover:bg-[#F97316] text-white font-black shadow-[0_4px_14px_rgba(234,88,12,0.4)]",
    btnTemario: "border-[#EA580C]/60 text-slate-200 hover:bg-[#EA580C]/20 hover:border-[#EA580C]",
    desc: "Automatización de presupuestos tipo S10 con Python y redacción de EETT normadas a Word.",
    tagColor: "text-[#FB923C]"
  }
};

const rutas = [
  {
    letra: "A",
    titulo: "Fundamentos Transversales",
    desc: "Herramientas de IA y análisis documental para todo profesional de la construcción.",
    cursos: [
      { codigo: "A4", nombre: "Prompt Engineering Pro para Obras", estado: "proximamente" },
      { codigo: "A5", nombre: "Python for Construction Engineers", estado: "proximamente" }
    ]
  },
  {
    letra: "B",
    titulo: "Gestión y Control de Proyectos",
    desc: "De la estimación al cronograma ejecutable y control de avance físico-financiero.",
    cursos: [
    ]
  },
  {
    letra: "C",
    titulo: "Especialidades de Ingeniería",
    desc: "Ingeniería de costos, formulación de EETT y agentes autónomos especializados.",
    cursos: [
      { codigo: "C4", nombre: "Auditoría Técnica y Forense de Expedientes", estado: "proximamente" },
      { codigo: "C5", nombre: "Ecosistemas de Agentes Autónomos y MCP", estado: "proximamente" }
    ]
  }
];

// Mapa estático de colores para Tailwind CSS en cursos sincrónicos (evita purgado en producción)
const sincThemes = {
  cyan: {
    glow: "bg-cyan-500/10",
    tagText: "text-cyan-400",
    border: "border-cyan-500/30 hover:border-cyan-500/50",
    badgeBg: "bg-cyan-500 text-slate-950",
    iconColor: "text-cyan-400"
  },
  blue: {
    glow: "bg-indigo-500/10",
    tagText: "text-indigo-400",
    border: "border-indigo-500/30 hover:border-indigo-500/50",
    badgeBg: "bg-indigo-500 text-white",
    iconColor: "text-indigo-400"
  },
  orange: {
    glow: "bg-orange-500/10",
    tagText: "text-orange-400",
    border: "border-orange-500/30 hover:border-orange-500/50",
    badgeBg: "bg-orange-500 text-slate-950",
    iconColor: "text-orange-400"
  }
};

function FormacionContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("sinc");
  const [selectedRuta, setSelectedRuta] = useState("TODAS");
  const [selectedCursoForPayment, setSelectedCursoForPayment] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  // Sincronizar activeTab cuando cambia searchParams (URL query) o hash
  useEffect(() => {
    const tabParam = searchParams?.get("tab");
    const hash = typeof window !== "undefined" ? window.location.hash.toLowerCase() : "";
    if (tabParam === "asinc" || hash.includes("asinc")) {
      setActiveTab("asinc");
    } else if (tabParam === "sinc" || hash.includes("sinc")) {
      setActiveTab("sinc");
    }
  }, [searchParams]);

  // Escuchar eventos globales y cambios de historial (popstate / hashchange / custom event)
  useEffect(() => {
    const applyFromUrl = () => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      const hash = window.location.hash.toLowerCase();
      if (tabParam === "asinc" || hash.includes("asinc")) {
        setActiveTab("asinc");
      } else if (tabParam === "sinc" || hash.includes("sinc")) {
        setActiveTab("sinc");
      }
    };

    const handleCustomTab = (e) => {
      if (e.detail === "sinc" || e.detail === "asinc") {
        setActiveTab(e.detail);
      }
    };

    window.addEventListener("pcai-tab-change", handleCustomTab);
    window.addEventListener("popstate", applyFromUrl);
    window.addEventListener("hashchange", applyFromUrl);

    applyFromUrl();

    return () => {
      window.removeEventListener("pcai-tab-change", handleCustomTab);
      window.removeEventListener("popstate", applyFromUrl);
      window.removeEventListener("hashchange", applyFromUrl);
    };
  }, []);

  const changeTab = (newTab) => {
    setActiveTab(newTab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", newTab);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const cursosFiltrados = selectedRuta === "TODAS"
    ? asincronicos
    : asincronicos.filter((c) => c.ruta === selectedRuta);

  return (
    <div className="min-h-screen bg-[#14161a] text-slate-100 selection:bg-cyan-500/30">
      <div className="fixed inset-0 tech-grid opacity-30 pointer-events-none" />

      <main className="relative z-10 pt-32 pb-32 px-6 md:px-8 max-w-7xl mx-auto">
        {/* Encabezado de Formación */}
        <header className="mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-black uppercase tracking-[0.2em] mb-6">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Project Control AI · Catálogo Oficial
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-6 uppercase leading-none">
            SISTEMA DE <br />
            <span className="text-neon">FORMACIÓN</span>
          </h1>

          <p className="text-xl md:text-2xl text-slate-300 font-normal max-w-3xl leading-relaxed mb-8">
            Capacitación técnica de alto impacto para ingenieros y profesionales de construcción: programas sincrónicos en vivo y cursos asincrónicos grabados con acompañamiento real.
          </p>

          {/* Banner hacia Servicios de Ingeniería */}
          <Link
            href="/servicios"
            className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-500/30 hover:border-emerald-400 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black shrink-0">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform">bolt</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500 text-slate-950">
                    SERVICIOS DE INGENIERÍA
                  </span>
                  <span className="text-xs text-emerald-300 font-bold">
                    ¿Buscas entregables instantáneos y agentes autónomos de IA?
                  </span>
                </div>
                <p className="text-sm font-semibold text-white mt-0.5">
                  Conoce nuestras <span className="text-emerald-400 underline underline-offset-4">Soluciones Agénticas y Consultoría</span>: Visor 4D/5D, APUs, MS Project VBA y Primavera P6 en segundos.
                </p>
              </div>
            </div>
            <div className="whitespace-nowrap px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1 shadow-md">
              Ver Servicios
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </div>
          </Link>

          {/* Tres pruebas de valor concretas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-[20px]">bolt</span>
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">Acceso Inmediato</p>
                <p className="text-[11px] text-slate-400">En plataforma Hotmart 24/7</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 backdrop-blur-md">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/30 text-cyan-300 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(245,168,0,0.3)]">
                <span className="material-symbols-outlined text-[20px]">engineering</span>
              </div>
              <div>
                <p className="text-xs font-black text-cyan-200 uppercase tracking-wider">Casos Reales de Obra</p>
                <p className="text-[11px] text-cyan-400/80">Túneles, presas, edificios y contratos</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-[20px]">download</span>
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">Plantillas y Flujos</p>
                <p className="text-[11px] text-slate-400">Excel matricial, macros VBA y prompts</p>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Selector: Únicamente Sincrónicas y Asincrónicas */}
        <div id="catalogo-formacion" className="scroll-mt-32 flex flex-col sm:flex-row gap-3 md:gap-4 mb-6 border-b border-white/10 pb-6">
          <button
            type="button"
            aria-pressed={activeTab === "sinc"}
            onClick={() => changeTab("sinc")}
            className={`px-6 md:px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.18em] transition-all flex items-center justify-center gap-2 ${
              activeTab === "sinc"
                ? "bg-orange-500 text-slate-950 shadow-[0_0_30px_rgba(244,99,15,0.4)] ring-2 ring-orange-400/50"
                : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="material-symbols-outlined text-base">sensors</span>
            Cursos en Vivo (Sincrónicos)
          </button>

          <button
            type="button"
            aria-pressed={activeTab === "asinc"}
            onClick={() => changeTab("asinc")}
            className={`px-6 md:px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.18em] transition-all flex items-center justify-center gap-2 ${
              activeTab === "asinc"
                ? "bg-cyan-500 text-slate-950 shadow-[0_0_30px_rgba(245,168,0,0.4)] ring-2 ring-cyan-400/50"
                : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="material-symbols-outlined text-base">schedule</span>
            Cursos Grabados (Asincrónicos)
          </button>
        </div>

        {/* Indicador Visual y Rápido del Catálogo Seleccionado */}
        <div className="mb-10 p-3.5 sm:p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className={`w-2.5 h-2.5 rounded-full ${activeTab === "sinc" ? "bg-orange-400 animate-pulse" : "bg-cyan-400 animate-pulse"}`} />
            <span className="text-xs font-black uppercase tracking-wider text-slate-300">
              Viendo ahora:{" "}
              <strong className={activeTab === "sinc" ? "text-orange-400" : "text-cyan-400"}>
                {activeTab === "sinc" ? "Capacitaciones Sincrónicas (En Vivo con Mentoría Directa)" : "Capacitaciones Asincrónicas (Cursos Grabados a tu Ritmo)"}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => changeTab(activeTab === "sinc" ? "asinc" : "sinc")}
            className="text-xs font-bold text-slate-400 hover:text-white transition-colors flex items-center gap-1 self-start sm:self-auto group"
          >
            <span>Cambiar a {activeTab === "sinc" ? "Cursos Grabados (Asincrónicos)" : "Cursos en Vivo (Sincrónicos)"}</span>
            <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
          </button>
        </div>

        {activeTab === "asinc" && (
          <div className="space-y-16">
            {/* NUEVO: Selector de Rutas Profesionales de Construcción */}
            <section className="p-8 md:p-10 rounded-3xl bg-slate-950/80 border border-white/10 backdrop-blur-xl relative overflow-hidden">
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-amber-400 text-lg">alt_route</span>
                  <span className="text-amber-400 text-xs font-black tracking-[0.25em] uppercase">Rutas de Formación Profesional</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">Elige tu Ruta Especializada</h2>
                <p className="text-slate-400 text-sm max-w-2xl mt-1">
                  Selecciona la ruta según tu área de trabajo en obra. Los bordes identifican la especialidad técnica de cada curso:
                </p>
              </div>

              {/* 3 Tarjetas de Rutas con Colores Fuertes de Construcción */}
              <div className="grid md:grid-cols-3 gap-5">
                {/* RUTA A */}
                <button
                  onClick={() => setSelectedRuta(selectedRuta === "A" ? "TODAS" : "A")}
                  className={`text-left p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col justify-between group ${
                    selectedRuta === "A"
                      ? 'border-[#4B6A88] bg-[#14181d] shadow-[0_0_25px_rgba(75,106,136,0.4)] scale-[1.02]'
                      : 'border-[#4B6A88]/60 bg-[#101419]/60 hover:border-[#4B6A88] hover:bg-[#14181d]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#4B6A88] text-white">
                        RUTA A
                      </span>
                      <span className="text-xs font-mono font-bold text-blue-300 bg-[#4B6A88]/20 px-2 py-0.5 rounded border border-[#4B6A88]/40">
                        {asincronicos.filter(c => c.ruta === "A").length} Cursos
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white mb-1 group-hover:text-blue-300 transition-colors">
                      {rutasConstruccion.A.titulo}
                    </h3>
                    <p className="text-xs font-bold text-[#8FAFD0] mb-2">
                      {rutasConstruccion.A.subtitulo}
                    </p>
                    <p className="text-xs text-slate-300 font-normal leading-relaxed">
                      {rutasConstruccion.A.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-[#8FAFD0]">
                    <span>{selectedRuta === "A" ? "Viendo Ruta A" : "Filtrar por Ruta A"}</span>
                    <span className="material-symbols-outlined text-sm">
                      {selectedRuta === "A" ? "check_circle" : "arrow_forward"}
                    </span>
                  </div>
                </button>

                {/* RUTA B */}
                <button
                  onClick={() => setSelectedRuta(selectedRuta === "B" ? "TODAS" : "B")}
                  className={`text-left p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col justify-between group ${
                    selectedRuta === "B"
                      ? 'border-[#D97706] bg-[#140F07] shadow-[0_0_25px_rgba(217,119,6,0.4)] scale-[1.02]'
                      : 'border-[#D97706]/60 bg-[#100C05]/60 hover:border-[#D97706] hover:bg-[#140F07]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#D97706] text-slate-950">
                        RUTA B
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-300 bg-[#D97706]/20 px-2 py-0.5 rounded border border-[#D97706]/40">
                        {asincronicos.filter(c => c.ruta === "B").length} Cursos
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white mb-1 group-hover:text-amber-300 transition-colors">
                      {rutasConstruccion.B.titulo}
                    </h3>
                    <p className="text-xs font-bold text-[#FBBF24] mb-2">
                      {rutasConstruccion.B.subtitulo}
                    </p>
                    <p className="text-xs text-slate-300 font-normal leading-relaxed">
                      {rutasConstruccion.B.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-[#FBBF24]">
                    <span>{selectedRuta === "B" ? "Viendo Ruta B" : "Filtrar por Ruta B"}</span>
                    <span className="material-symbols-outlined text-sm">
                      {selectedRuta === "B" ? "check_circle" : "arrow_forward"}
                    </span>
                  </div>
                </button>

                {/* RUTA C */}
                <button
                  onClick={() => setSelectedRuta(selectedRuta === "C" ? "TODAS" : "C")}
                  className={`text-left p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col justify-between group ${
                    selectedRuta === "C"
                      ? 'border-[#EA580C] bg-[#160B06] shadow-[0_0_25px_rgba(234,88,12,0.4)] scale-[1.02]'
                      : 'border-[#EA580C]/60 bg-[#120904]/60 hover:border-[#EA580C] hover:bg-[#160B06]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#EA580C] text-white">
                        RUTA C
                      </span>
                      <span className="text-xs font-mono font-bold text-orange-300 bg-[#EA580C]/20 px-2 py-0.5 rounded border border-[#EA580C]/40">
                        {asincronicos.filter(c => c.ruta === "C").length} Cursos
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white mb-1 group-hover:text-orange-300 transition-colors">
                      {rutasConstruccion.C.titulo}
                    </h3>
                    <p className="text-xs font-bold text-[#FB923C] mb-2">
                      {rutasConstruccion.C.subtitulo}
                    </p>
                    <p className="text-xs text-slate-300 font-normal leading-relaxed">
                      {rutasConstruccion.C.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-[#FB923C]">
                    <span>{selectedRuta === "C" ? "Viendo Ruta C" : "Filtrar por Ruta C"}</span>
                    <span className="material-symbols-outlined text-sm">
                      {selectedRuta === "C" ? "check_circle" : "arrow_forward"}
                    </span>
                  </div>
                </button>
              </div>
            </section>

            {/* Listado de Tarjetas de Cursos Asincrónicos */}
            <div>
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                  <span className="text-amber-400 text-[10px] font-black tracking-[0.3em] uppercase block mb-1">Catálogo Activo · Hotmart</span>
                  <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
                    {selectedRuta === "TODAS" ? `Todos los Cursos Disponibles (${asincronicos.length})` : `Cursos de la ${rutasConstruccion[selectedRuta].titulo}`}
                  </h2>
                  <p className="text-slate-400 font-light text-sm max-w-2xl mt-1">
                    Afiches oficiales, temarios completos en Hotmart y acceso de por vida.
                  </p>
                </div>

                {/* Filtros rápidos */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedRuta("TODAS")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      selectedRuta === "TODAS"
                        ? "bg-white text-slate-950 font-black shadow-md"
                        : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
                    }`}
                  >
                    Todos ({asincronicos.length})
                  </button>
                  <button
                    onClick={() => setSelectedRuta("A")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                      selectedRuta === "A"
                        ? "bg-[#4B6A88] text-white border-[#4B6A88] shadow-[0_0_15px_rgba(75,106,136,0.4)]"
                        : "bg-[#101419] text-blue-300 border-[#4B6A88]/40 hover:border-[#4B6A88]"
                    }`}
                  >
                    Ruta A ({asincronicos.filter(c => c.ruta === "A").length})
                  </button>
                  <button
                    onClick={() => setSelectedRuta("B")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                      selectedRuta === "B"
                        ? "bg-[#D97706] text-slate-950 font-black border-[#D97706] shadow-[0_0_15px_rgba(217,119,6,0.4)]"
                        : "bg-[#100C05] text-amber-300 border-[#D97706]/40 hover:border-[#D97706]"
                    }`}
                  >
                    Ruta B ({asincronicos.filter(c => c.ruta === "B").length})
                  </button>
                  <button
                    onClick={() => setSelectedRuta("C")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                      selectedRuta === "C"
                        ? "bg-[#EA580C] text-white font-black border-[#EA580C] shadow-[0_0_15px_rgba(234,88,12,0.4)]"
                        : "bg-[#120904] text-orange-300 border-[#EA580C]/40 hover:border-[#EA580C]"
                    }`}
                  >
                    Ruta C ({asincronicos.filter(c => c.ruta === "C").length})
                  </button>
                </div>
              </div>

              {/* Grid de Tarjetas Ultra-Limpias */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cursosFiltrados.map((curso) => {
                  const rutaInfo = rutasConstruccion[curso.ruta] || rutasConstruccion.A;

                  return (
                    <div
                      key={curso.id}
                      id={`curso-${curso.id}`}
                      className={`rounded-3xl border-2 ${rutaInfo.borderClass} ${rutaInfo.cardBg} p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl group`}
                    >
                      {/* Portada Oficial con Imagen Encajada 3:4 */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-black/60 mb-4 border border-white/10 shadow-inner">
                        <Image fill sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw" quality={70}
                          src={curso.imagen}
                          alt={curso.nombre}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        {/* Badges superiores */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider backdrop-blur-md shadow-md ${rutaInfo.badgeSolid}`}>
                            {curso.id}
                          </span>
                          {curso.id === "A1" && (
                            <span className="text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-cyan-400 text-slate-950 shadow-md">
                              OFERTA $5 USD
                            </span>
                          )}
                        </div>
                        <div className="absolute top-2.5 right-2.5">
                          <span className="text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-black/80 text-white border border-white/20 backdrop-blur-md">
                            HOTMART
                          </span>
                        </div>
                      </div>

                      {/* Cuerpo de la Tarjeta: Nombre y Monto */}
                      <div className="flex-1 flex flex-col justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${rutaInfo.badgeBg}`}>
                              RUTA {curso.ruta}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">
                              {curso.tag}
                            </span>
                          </div>
                          <h3 className="text-sm md:text-base font-bold text-white leading-snug line-clamp-2 min-h-[2.75rem] group-hover:text-white transition-colors">
                            {curso.nombre}
                          </h3>
                        </div>

                        {/* Monto Oficial */}
                        <div className="pt-3 mt-3 border-t border-white/10 flex items-baseline justify-between">
                          {curso.id === "A1" ? (
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-slate-500 line-through font-bold">$14.99 USD</span>
                                <span className="text-2xl font-black text-cyan-400 tracking-tight">$5.00 USD</span>
                              </div>
                              <span className="text-[9px] text-cyan-300 font-bold uppercase tracking-wider block">Reducido de $15 a $5 USD</span>
                            </div>
                          ) : (
                            <div>
                              <span className="text-2xl font-black text-white tracking-tight">{curso.precio}</span>
                              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Acceso 24/7</span>
                            </div>
                          )}
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                            <span className="material-symbols-outlined text-xs">verified</span> Oficial
                          </span>
                        </div>
                      </div>

                      {/* Botones de Acción: Ver Temario y Comprar */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                        <Link
                          href={curso.brochure}
                          target="_blank"
                          className={`py-2.5 px-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1 border ${rutaInfo.btnTemario}`}
                        >
                          <span className="material-symbols-outlined text-[14px]">description</span>
                          Temario
                        </Link>
                        <Link
                          href={curso.link}
                          target="_blank"
                          className={`py-2.5 px-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1 ${
                            curso.id === "A1"
                              ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black shadow-[0_4px_14px_rgba(245,168,0,0.4)]"
                              : rutaInfo.btnPrimary
                          }`}
                        >
                          <span className="material-symbols-outlined text-[14px]">shopping_cart</span>
                          {curso.id === "A1" ? "Comprar ($5)" : "Comprar"}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Plan de Micro-Especialización (Rutas Sincronizadas y estados claros) */}
            <section className="pt-12 border-t border-white/5">
              <div className="text-center mb-16">
                <span className="text-cyan-400 text-[10px] font-black tracking-[0.5em] uppercase mb-4 block">Ecosistema Profesional</span>
                <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase mb-6">Plan de Micro-Especialización</h2>
                <p className="text-slate-400 max-w-2xl mx-auto font-light leading-relaxed text-sm">
                  Ruta estructurada para dominar desde los fundamentos de IA y auditoría forense hasta la programación con agentes autónomos en obra.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {rutas.map((ruta) => (
                  <div key={ruta.letra} className="p-8 md:p-10 rounded-[40px] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl font-black text-white mb-6">
                      {ruta.letra}
                    </div>
                    <h3 className="text-xl font-black text-white mb-2 uppercase">{ruta.titulo}</h3>
                    <p className="text-xs text-slate-400 mb-8 font-light leading-relaxed">{ruta.desc}</p>

                    <div className="space-y-3.5">
                      {[...asincronicos.filter(c => c.ruta === ruta.letra).map(c => ({ codigo: c.id, nombre: c.nombre, estado: "disponible" })), ...ruta.cursos.filter(c => c.estado === "proximamente" && !asincronicos.some(a => a.id === c.codigo))].map((c, i) => (
                        <div key={i} className="flex items-start justify-between gap-3 text-xs text-slate-300 group">
                          <div className="flex items-start gap-2.5">
                            <span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${c.estado === 'disponible' ? 'bg-cyan-400' : 'bg-slate-600'}`} />
                            <span className={c.estado === 'disponible' ? 'text-slate-200 group-hover:text-cyan-300 font-medium' : 'text-slate-500'}>
                              <strong className="text-white font-mono mr-1">{c.codigo}:</strong> {c.nombre}
                            </span>
                          </div>
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            c.estado === 'disponible'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-white/5 text-slate-500 border border-white/5'
                          }`}>
                            {c.estado === 'disponible' ? 'Disponible' : 'Próximamente'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "sinc" && (
          <div className="space-y-16">
            {/* Cursos Sincrónicos: Convocatoria Oficial Abierta (Destacada) */}
            <div>
              <div className="mb-8">
                <span className="text-orange-400 text-[10px] font-black tracking-[0.3em] uppercase block mb-1">Clases en Vivo · Masterclass</span>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
                  {sincronicos.filter(c => !c.cerrado).length > 1 ? "Próximas Convocatorias Oficiales" : "Próxima Convocatoria Oficial"}
                </h2>
                <p className="text-slate-400 font-light text-sm max-w-2xl mt-1">
                  Capacitación intensiva en tiempo real con resolución de consultas, talleres interactivos y acompañamiento directo.
                </p>
              </div>

              {/* Tarjetas Destacadas de Convocatoria Abierta */}
              <div className="space-y-8">
                {sincronicos.filter(c => !c.cerrado).map((curso) => {
                const theme = sincThemes[curso.colorKey] || sincThemes.cyan;

                return (
                  <div key={curso.id} className="p-8 md:p-12 rounded-[40px] bg-gradient-to-br from-slate-900 via-slate-900 to-[#15181c] border-2 border-cyan-500/40 relative overflow-hidden shadow-[0_0_50px_rgba(245,168,0,0.15)]">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/15 blur-[90px] pointer-events-none" />

                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black tracking-[0.3em] uppercase text-cyan-400">
                          {curso.tag}
                        </span>
                        <span className="bg-cyan-500 text-slate-950 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-pulse">
                          {curso.destacado}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">ID: {curso.id} · Formato Sincrónico</span>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8 items-start">
                      <div className="lg:col-span-2 space-y-4">
                        <h3 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-snug">
                          {curso.nombre}
                        </h3>
                        <p className="text-slate-300 font-normal text-sm md:text-base leading-relaxed">
                          {curso.desc}
                        </p>

                        {/* Caso Real */}
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs flex items-start gap-3">
                          <span className="material-symbols-outlined text-amber-400 text-lg">apartment</span>
                          <div>
                            <strong className="text-amber-300 uppercase tracking-wider text-[10px] block">Caso Real de Obra:</strong>
                            <span className="text-slate-300">{curso.casoReal}</span>
                          </div>
                        </div>

                        {/* Datos de Fechas y Horarios */}
                        <div className="grid sm:grid-cols-2 gap-3 pt-2">
                          <div className="flex items-center gap-3 text-xs text-slate-300 bg-black/40 p-3 rounded-xl border border-white/5">
                            <span className="material-symbols-outlined text-base text-cyan-400">calendar_today</span>
                            <span><strong className="text-white">Inicio:</strong> {curso.inicio}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-300 bg-black/40 p-3 rounded-xl border border-white/5">
                            <span className="material-symbols-outlined text-base text-cyan-400">schedule</span>
                            <span>{curso.horario}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-300 bg-black/40 p-3 rounded-xl border border-white/5">
                            <span className="material-symbols-outlined text-base text-cyan-400">event_available</span>
                            <span><strong className="text-white">Fin:</strong> {curso.fin}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-300 bg-black/40 p-3 rounded-xl border border-white/5">
                            <span className="material-symbols-outlined text-base text-cyan-400">more_time</span>
                            <span>{curso.sesiones}</span>
                          </div>
                        </div>
                      </div>

                      {/* Caja de Inscripción y Precios */}
                      <div className="p-6 rounded-3xl bg-black/60 border border-white/10 flex flex-col justify-between h-full">
                        <div className="mb-6">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Inversión Oficial</span>
                          <div className="flex flex-wrap items-baseline gap-3">
                            <span className="text-4xl font-black text-white">{curso.precio}</span>
                            <span className="text-sm text-cyan-400 font-extrabold uppercase tracking-wider">{curso.precioSoles}</span>
                          </div>
                          {curso.precioPaypal ? (
                            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
                              <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-300 font-bold">
                                PayPal: {curso.precioPaypal}
                              </span>
                              {curso.precioBilletera && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold">
                                  Billetera Digital: {curso.precioBilletera}
                                </span>
                              )}
                            </div>
                          ) : null}
                          <p className="text-[11px] text-slate-400 mt-2">Acceso a clases en vivo, grabaciones y materiales de por vida.</p>
                        </div>

                        <div className="space-y-2.5">
                          {curso.brochure && (
                            <Link
                              href={curso.brochure}
                              target="_blank"
                              className="w-full py-3 bg-white/5 border border-white/10 text-slate-200 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-white/15 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                              <span className="material-symbols-outlined text-sm">download</span>
                              Descargar Temario PDF
                            </Link>
                          )}
                          <Link
                            href={`${curso.link}?curso=${encodeURIComponent(curso.registro)}`}
                            className="w-full py-3.5 bg-cyan-500 text-slate-950 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-cyan-400 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,168,0,0.4)]"
                          >
                            <span className="material-symbols-outlined text-sm">how_to_reg</span>
                            Ficha de Inscripción
                          </Link>

                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <Link
                              href={curso.paypal}
                              target="_blank"
                              className="py-2.5 bg-blue-500/10 border border-blue-500/30 rounded-xl text-[10px] font-black text-blue-400 uppercase tracking-wider hover:bg-blue-500/20 text-center transition-all flex flex-col items-center justify-center"
                            >
                              <span>PayPal</span>
                              <span className="text-[9px] font-semibold text-blue-300/80">{curso.precioPaypal || curso.precio}</span>
                            </Link>
                            <Link
                              href={`/pagos-internacionales${curso.precioBilletera ? `?monto=${curso.precioBilletera.match(/\d+/)?.[0] || ""}` : ""}`}
                              target="_blank"
                              className="py-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-[10px] font-black text-emerald-400 uppercase tracking-wider hover:bg-emerald-500/20 text-center transition-all flex flex-col items-center justify-center"
                            >
                              <span>Billetera Digital</span>
                              <span className="text-[9px] font-semibold text-emerald-300/80">{curso.precioBilletera || "$1 USD desc."}</span>
                            </Link>
                          </div>

                          <Link
                            href={`https://wa.me/51993147501?text=Hola,%20quiero%20inscribirme%20al%20curso%20${encodeURIComponent(curso.nombre)}%20por%20Yape/Plin.`}
                            target="_blank"
                            className="w-full py-3 bg-white/5 border border-white/10 text-emerald-400 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-emerald-500/10 text-center flex items-center justify-center gap-2 transition-all"
                          >
                            <span className="material-symbols-outlined text-sm">qr_code_2</span>
                            Pagar con Yape / Plin (Perú)
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>

            {/* Ediciones Anteriores y Lista de Espera */}
            {sincronicos.some(c => c.cerrado) && (
              <div className="pt-8 border-t border-white/5">
                <div className="mb-6">
                  <span className="text-slate-500 text-[10px] font-black tracking-[0.3em] uppercase block mb-1">Historial Académico</span>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">Ediciones en Curso y Lista de Espera</h3>
                  <p className="text-slate-400 text-xs">
                    Programas en pleno dictado con vacantes completadas. Puedes unirte a la lista de espera para la siguiente edición.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {sincronicos.filter(c => c.cerrado).map((curso) => {
                    const theme = sincThemes[curso.colorKey] || sincThemes.orange;

                    return (
                      <div key={curso.id} className="p-6 rounded-3xl bg-white/[0.02] border border-white/10 flex flex-col justify-between opacity-90 hover:opacity-100 transition-all">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className={`text-[10px] font-black tracking-wider uppercase ${theme.tagText}`}>
                              {curso.tag}
                            </span>
                            <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              {curso.estadoBadge || "Matrículas Cerradas"}
                            </span>
                          </div>

                          <h4 className="text-lg font-bold text-slate-200 mb-2">{curso.nombre}</h4>
                          <p className="text-slate-400 text-xs mb-4 leading-relaxed">{curso.desc}</p>

                          <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-[11px] mb-4">
                            <span className="text-slate-500 font-bold uppercase tracking-wider text-[8px] block">Caso Real:</span>
                            <span className="text-slate-300">{curso.casoReal}</span>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                          <div>
                            <span className="text-sm font-bold text-slate-500 line-through block">{curso.precio}</span>
                            <span className="text-[10px] text-slate-500 uppercase">{curso.sesiones}</span>
                          </div>
                          <Link
                            href={`https://wa.me/51993147501?text=Hola,%20deseo%20entrar%20a%20la%20lista%20de%20espera%20para%20la%20nueva%20edici%C3%B3n%20del%20curso%20${encodeURIComponent(curso.nombre)}.`}
                            target="_blank"
                            className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-cyan-300 uppercase tracking-wider hover:bg-cyan-500/10 transition-all flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-sm">chat</span>
                            Lista de Espera (WhatsApp)
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Canales y Métodos de Pago Oficiales */}
            <div className="grid md:grid-cols-2 gap-8 mt-12">
              {/* Perú Section */}
              <div className="glass-panel p-8 md:p-10 rounded-[40px] border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <span className="material-symbols-outlined text-8xl text-white">account_balance</span>
                </div>
                <div className="flex items-center gap-4 mb-8">
                  <span className="text-3xl">🇵🇪</span>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Pagos en Perú</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Soles y Dólares</p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-black text-xs">Y/P</div>
                      <div>
                        <p className="font-bold text-white text-xs md:text-sm">Yape / Plin</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Pagos instantáneos</p>
                      </div>
                    </div>
                    <Link href="https://wa.me/51993147501" target="_blank" className="text-[10px] font-black text-cyan-400 border border-cyan-400/30 px-3.5 py-1.5 rounded-full hover:bg-cyan-400/10 transition-all">
                      +51 993 147 501
                    </Link>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 font-black text-xs">BCP</div>
                      <div>
                        <p className="font-bold text-white text-xs md:text-sm">Transferencia BCP</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Soles y Dólares</p>
                      </div>
                    </div>
                    <Link href="https://wa.me/51993147501?text=Hola,%20solicito%20número%20de%20cuenta%20BCP" target="_blank" className="text-[10px] font-black text-blue-400 border border-blue-400/30 px-3.5 py-1.5 rounded-full hover:bg-blue-400/10 transition-all">
                      Consultar
                    </Link>
                  </div>
                </div>
              </div>

              {/* Internacional Section */}
              <div className="glass-panel p-8 md:p-10 rounded-[40px] border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <span className="material-symbols-outlined text-8xl text-white">public</span>
                </div>
                <div className="flex items-center gap-4 mb-8">
                  <span className="text-3xl">🌎</span>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Internacional</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Acceso Global 24/7</p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:border-indigo-500/30 transition-all">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-xs">PP</div>
                      <div>
                        <p className="font-bold text-white text-xs md:text-sm">PayPal</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Visa / Mastercard</p>
                      </div>
                    </div>
                    <Link href="https://paypal.me/ProjectControlAI" target="_blank" className="text-[10px] font-black text-indigo-400 border border-indigo-400/30 px-3.5 py-1.5 rounded-full hover:bg-indigo-400/10 transition-all">
                      Pagar
                    </Link>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-xs">BD</div>
                      <div>
                        <p className="font-bold text-white text-xs md:text-sm">Billetera Digital</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Remesa Internacional ($1 USD desc.)</p>
                      </div>
                    </div>
                    <Link href="/pagos-internacionales" target="_blank" className="text-[10px] font-black text-emerald-400 border border-emerald-400/30 px-3.5 py-1.5 rounded-full hover:bg-emerald-400/10 transition-all">
                      Ver Países
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function Formacion() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#14161a]" />}>
      <FormacionContent />
    </Suspense>
  );
}
