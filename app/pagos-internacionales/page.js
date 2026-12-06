"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const PAISES_REMESAS = [
  {
    region: "México",
    bandera: "🇲🇽",
    moneda: "MXN / USD",
    opciones: ["Western Union", "Remitly", "MoneyGram", "Ria Money Transfer", "Xoom (PayPal)"],
    nota: "Puedes pagar desde la app o web con tarjeta de débito/crédito, transferencia SPEI o en ventanilla."
  },
  {
    region: "Centroamérica",
    subtitulo: "Guatemala, El Salvador, Honduras, Nicaragua, Costa Rica y Panamá",
    bandera: "🌎",
    moneda: "Moneda local / USD",
    opciones: ["Western Union", "MoneyGram", "Remitly", "Ria Money Transfer", "Xoom"],
    nota: "Selecciona destino Perú → Billetera Móvil (Yape) desde la app, sitio web o agencia autorizada."
  },
  {
    region: "Colombia",
    bandera: "🇨🇴",
    moneda: "COP",
    opciones: ["Western Union", "Remitly", "Ria Money Transfer", "MoneyGram", "Xoom"],
    nota: "Pago directo desde tu cuenta o tarjeta en pesos colombianos; la app muestra la conversión a soles antes de confirmar."
  },
  {
    region: "Chile",
    bandera: "🇨🇱",
    moneda: "CLP",
    opciones: ["Tenpo", "Ria Money Transfer", "AFEX", "Western Union", "MoreMoney", "Retorna", "Sharemoney", "MoneyGram"],
    nota: "Desde Tenpo, AFEX o Ria la acreditación a Yape en Perú suele llegar en minutos."
  },
  {
    region: "Resto de Sudamérica y Caribe",
    subtitulo: "Ecuador, Bolivia, Argentina, Uruguay, Paraguay, Brasil y Rep. Dominicana",
    bandera: "🇵🇪",
    moneda: "Moneda local / USD",
    opciones: ["Western Union", "MoneyGram", "Ria Money Transfer", "Remitly"],
    nota: "Verifica en la app disponible en tu país la opción de entrega en Billetera Móvil (Yape - Perú)."
  },
  {
    region: "EE. UU. y España / Europa",
    bandera: "🇺🇸",
    moneda: "USD / EUR",
    opciones: ["Western Union", "Remitly", "Ria Money Transfer", "Xoom", "XE", "Monty", "Intermex", "Uniteller"],
    nota: "Envío directo con tarjeta de débito, crédito o cuenta bancaria hacia billetera móvil Yape en Perú."
  }
];

function PagosInternacionalesContent() {
  const searchParams = useSearchParams();
  const montoParam = searchParams?.get("monto");
  const monto = montoParam && /^\d+$/.test(montoParam) ? Number(montoParam) : null;

  const tarifas = [
    { label: "Agentes Especializados IA", paypal: "$25 USD", billetera: "$24 USD", ahorro: "$1 USD", highlight: monto === 24 },
    { label: "Taller Práctico 4h / Consultoría (1h)", paypal: "$35 USD", billetera: "$34 USD", ahorro: "$1 USD", highlight: monto === 34 },
    { label: "Cursos Masterclass en Vivo", paypal: "$95 USD", billetera: "$94 USD", ahorro: "$1 USD", highlight: monto === 94 },
  ];

  const whatsappMsg = monto
    ? `Hola Ing. Aurelio, realicé el envío internacional de $${monto} USD vía Billetera Digital (Yape Remesas) al +51 993 147 501. Adjunto mi comprobante con el número de operación.`
    : "Hola Ing. Aurelio, deseo realizar un pago internacional vía Billetera Digital (Yape Remesas) con $1 USD de descuento. Adjunto mi comprobante.";

  return (
    <div className="min-h-screen bg-[#14161a] text-slate-100 pb-24">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 space-y-12">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Ahorra $1 USD frente a PayPal
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              México · Centroamérica · Sudamérica · EE. UU. · España
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Pago Internacional por <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Billetera Digital</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Si estás fuera del Perú y prefieres no usar PayPal (o ahorrar <strong className="text-emerald-300">$1 USD</strong> por comisiones internacionales), puedes enviar tu pago directamente a nuestra billetera digital oficial en Perú (<strong className="text-white">Yape</strong>) mediante cualquier remesadora asociada en tu país.
          </p>

          {monto && (
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold block">Monto seleccionado con descuento</span>
                <p className="text-xl sm:text-2xl font-black text-white">
                  ${monto} USD <span className="text-sm font-normal text-slate-300">(en lugar de ${monto + 1} USD por PayPal)</span>
                </p>
              </div>
              <a
                href={`https://wa.me/51993147501?text=${encodeURIComponent(whatsappMsg)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all text-center shrink-0"
              >
                Enviar Comprobante por WhatsApp →
              </a>
            </div>
          )}
        </header>

        {/* Tabla de Tarifas con Descuento */}
        <section className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-5">
          <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
            Tarifas Internacionales (Billetera Digital vs. PayPal)
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {tarifas.map((t) => (
              <div
                key={t.label}
                className={`p-5 rounded-2xl border transition-all ${
                  t.highlight
                    ? "bg-emerald-950/30 border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.15)]"
                    : "bg-black/40 border-slate-800"
                }`}
              >
                <p className="text-xs font-bold text-slate-300 mb-3">{t.label}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-emerald-400 font-mono">{t.billetera}</span>
                  <span className="text-xs text-slate-500 line-through">{t.paypal}</span>
                </div>
                <p className="text-[11px] text-emerald-300/90 mt-1 font-semibold">
                  Ahorras {t.ahorro} vía Billetera Digital
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Paso a Paso + Datos del Titular */}
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-5">
            <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
              ¿Cómo realizar el envío en 3 pasos?
            </h2>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1">
                <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">Paso 1 · Elige tu app o remesadora local</span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Ingresa a la app, web o agencia física disponible en tu país (ver lista abajo) y selecciona envío a <strong className="text-white">Perú → Billetera Móvil: Yape</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1">
                <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">Paso 2 · Ingresa el monto y nuestros datos</span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Coloca el equivalente a <strong className="text-emerald-300">${monto || 24} USD</strong> (o <strong className="text-emerald-300">$34 USD</strong> según tu producto). La app convertirá automáticamente desde tu moneda local a Soles en Perú y te mostrará el monto exacto antes de confirmar.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1">
                <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">Paso 3 · Envíanos el comprobante</span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Al confirmar recibirás un comprobante con el <strong className="text-white">número de operación</strong>. Envíalo por WhatsApp para validar y activar tu acceso de inmediato.
                </p>
              </div>
            </div>
          </div>

          {/* Datos exactos del receptor en Perú */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-emerald-500/30 space-y-5">
            <div className="flex items-center gap-2 text-emerald-400">
              <span className="material-symbols-outlined">account_balance_wallet</span>
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-white">
                Datos del Receptor (Perú)
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Billetera Móvil de Destino</span>
                <strong className="text-white">Yape (Perú)</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Nombre Completo del Titular</span>
                <strong className="text-white">Aurelio Alfonso Solórzano Ríos</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Número de Celular Yape</span>
                <strong className="text-emerald-300 font-mono text-base">+51 993 147 501</strong>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={`https://wa.me/51993147501?text=${encodeURIComponent(whatsappMsg)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 text-center shadow-lg"
              >
                <span className="material-symbols-outlined text-base">chat</span>
                Enviar Comprobante por WhatsApp
              </a>
              <a
                href={monto ? `https://paypal.me/ProjectControlAI/${monto + 1}USD` : "https://paypal.me/ProjectControlAI"}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 text-center"
              >
                Prefiero pagar con PayPal (${monto ? monto + 1 : 25} USD) ↗
              </a>
            </div>
          </div>
        </section>

        {/* Alternativas por País */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest block mb-1">
              Cobertura Internacional
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
              Alternativas por País (de México hasta Chile)
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Elige la plataforma o remesadora disponible en tu país asociada a <strong className="text-white">Yape Remesas</strong> en Perú:
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {PAISES_REMESAS.map((item) => (
              <div key={item.region} className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <span>{item.bandera}</span>
                      <span>{item.region}</span>
                    </h3>
                    {item.subtitulo && (
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.subtitulo}</p>
                    )}
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700 shrink-0">
                    {item.moneda}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {item.opciones.map((op) => (
                    <span
                      key={op}
                      className="px-2.5 py-1 rounded-lg bg-black/50 border border-slate-700/80 text-xs font-semibold text-slate-200"
                    >
                      {op}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{item.nota}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="pt-4 flex flex-wrap gap-4">
          <Link href="/servicios?tab=agentes" className="text-xs font-bold text-cyan-400 hover:underline">
            ← Volver a Soluciones Agénticas
          </Link>
          <Link href="/formacion" className="text-xs font-bold text-cyan-400 hover:underline">
            ← Volver a Formación y Cursos
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function PagosInternacionalesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#14161a]" />}>
      <PagosInternacionalesContent />
    </Suspense>
  );
}
