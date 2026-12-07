import React, { useState } from 'react';
import type { PreviewType } from '../data/projects';
import type { Locale } from '../i18n/dictionaries';
import { playTactileClick } from '../utils/retroAudio';

interface PreviewProps {
  type: PreviewType;
  locale: Locale;
}

export const ProjectInteractivePreview: React.FC<PreviewProps> = ({ type, locale }) => {
  if (type === 'warden') return <WardenDashboardPreview locale={locale} />;
  if (type === 'vision') return <VisionPreview locale={locale} />;
  return <RagPreview locale={locale} />;
};

const WardenDashboardPreview: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const logs = [
    {
      method: 'POST',
      path: '/api/auth/login',
      status: 200,
      ms: '14ms',
      body: '{ "email": "ops@company.com", "password": "[MASKED]", "token": "[MASKED]" }',
    },
    {
      method: 'GET',
      path: '/api/orders?limit=25',
      status: 200,
      ms: '8ms',
      body: '{ "count": 25, "strategy": "sqlite-wal", "cached": false }',
    },
    {
      method: 'POST',
      path: '/api/webhooks/sync',
      status: 202,
      ms: '19ms',
      body: '{ "event": "inventory.updated", "secret": "[MASKED]", "queued": true }',
    },
    {
      method: 'GET',
      path: '/api/health',
      status: 200,
      ms: '2ms',
      body: '{ "status": "healthy", "uptime_s": 84120 }',
    },
  ];

  const active = logs[selectedIdx] ?? logs[0];

  return (
    <div className="w-full h-full rounded-lg bg-[#081116] text-[#e6eff2] p-4 sm:p-5 flex flex-col justify-between font-mono-tech text-xs">
      {/* Embedded /warden Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#3be8b0]" />
          <span className="text-[#3be8b0] font-semibold">warden-logger</span>
          <span className="text-[#6b8290]">/warden</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#9cb2be]">
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
            storage: sqlite (WAL)
          </span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
            mask_fields: active
          </span>
        </div>
      </div>

      {/* Traffic Rows + Payload Inspector */}
      <div className="my-3 grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 items-stretch">
        <div className="md:col-span-7 space-y-1.5">
          <div className="text-[10px] uppercase tracking-wider text-[#6b8290] mb-1">
            {locale === 'es' ? 'Tráfico HTTP capturado' : 'Captured HTTP Traffic'}
          </div>
          {logs.map((row, idx) => {
            const isSel = idx === selectedIdx;
            return (
              <button
                key={row.path}
                type="button"
                onClick={() => {
                  playTactileClick(640);
                  setSelectedIdx(idx);
                }}
                className={`w-full text-left px-3 py-2 rounded border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSel
                    ? 'bg-[#10242e] border-[#3be8b0] text-[#e6eff2]'
                    : 'bg-[#0b161c] border-white/10 text-[#9cb2be] hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                      row.method === 'POST'
                        ? 'bg-[#3c82e6]/25 text-[#5ce1e6]'
                        : 'bg-[#3be8b0]/20 text-[#3be8b0]'
                    }`}
                  >
                    {row.method}
                  </span>
                  <span className="truncate">{row.path}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-[11px]">
                  <span className="text-[#3be8b0]">{row.status}</span>
                  <span className="text-[#6b8290]">{row.ms}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-5 rounded border border-white/10 bg-[#050c10] p-3 flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#5ce1e6] mb-2">
              {locale === 'es' ? 'Inspección de Payload' : 'Payload Inspector'}
            </div>
            <div className="text-[11px] text-[#6b8290] mb-1.5">
              {active.method} {active.path}
            </div>
            <pre className="text-[11px] leading-relaxed text-[#e6eff2] whitespace-pre-wrap break-words">
              {active.body}
            </pre>
          </div>
          <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-[#6b8290]">
            <span>Express / Fastify</span>
            <span className="text-[#3be8b0]">batch_flush: ok</span>
          </div>
        </div>
      </div>

      {/* Bottom Metric Strip */}
      <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/10 text-[11px]">
        <div>
          <span className="text-[#6b8290] block">ADAPTER</span>
          <span>Express & Fastify</span>
        </div>
        <div>
          <span className="text-[#6b8290] block">BACKENDS</span>
          <span>Memory · SQLite · PG</span>
        </div>
        <div>
          <span className="text-[#6b8290] block">UI ROUTE</span>
          <span className="text-[#3be8b0]">/warden</span>
        </div>
      </div>
    </div>
  );
};

const VisionPreview: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [zone, setZone] = useState<'perimeter' | 'hazard'>('perimeter');

  return (
    <div className="w-full h-full rounded-lg bg-[#081116] text-[#e6eff2] p-4 border border-[rgba(92,225,230,0.18)] font-mono-tech text-xs flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <span className="text-[#5ce1e6]">edge-pi-01 · RTSP 24FPS</span>
        <div className="flex gap-1">
          {(['perimeter', 'hazard'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => {
                playTactileClick(640);
                setZone(z);
              }}
              className={`px-2 py-0.5 rounded text-[11px] cursor-pointer transition-colors ${
                zone === z
                  ? 'bg-[#3be8b0] text-[#071412] font-medium'
                  : 'bg-white/10 text-[#9cb2be]'
              }`}
            >
              {z === 'perimeter'
                ? locale === 'es'
                  ? 'Perímetro'
                  : 'Perimeter'
                : locale === 'es'
                  ? 'Zona Riesgo'
                  : 'Hazard'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-3 flex-1 min-h-[160px] rounded border border-white/10 bg-[#050c10] overflow-hidden">
        <svg viewBox="0 0 320 110" className="w-full h-full">
          <path d="M0 78 L320 78" stroke="rgba(230,239,242,0.16)" strokeWidth="1" />
          <polygon
            points={zone === 'perimeter' ? '26,24 190,24 210,94 26,94' : '155,20 296,20 296,96 140,96'}
            fill={zone === 'perimeter' ? 'rgba(92,225,230,0.08)' : 'rgba(235,94,62,0.14)'}
            stroke={zone === 'perimeter' ? '#5ce1e6' : '#eb5e3e'}
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />
          <rect
            x={zone === 'perimeter' ? 88 : 206}
            y={34}
            width={44}
            height={52}
            fill="none"
            stroke="#3be8b0"
            strokeWidth="1.8"
          />
          <text
            x={zone === 'perimeter' ? 88 : 196}
            y={28}
            fill="#3be8b0"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
          >
            {zone === 'perimeter' ? 'SUBJECT · 0.94' : 'HIGH · 0.91'}
          </text>
        </svg>
      </div>
    </div>
  );
};

const RagPreview: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const steps =
    locale === 'es'
      ? [
          { btn: 'Auth', tag: 'AD AUTH', text: 'Usuario validado vía Active Directory · Grupo: Ops-Eng' },
          { btn: 'Contexto', tag: 'VECTOR', text: 'Fragmentos recuperados de manuales internos (sim: 0.89)' },
          { btn: 'Respuesta', tag: 'CITA', text: 'Procedimiento citado y acceso directo a herramienta interna.' },
        ]
      : [
          { btn: 'Auth', tag: 'AD AUTH', text: 'Session verified via Active Directory · Group: Ops-Eng' },
          { btn: 'Retrieve', tag: 'VECTOR', text: 'Internal SOP passages retrieved (cosine sim: 0.89)' },
          { btn: 'Answer', tag: 'CITED', text: 'Grounded workflow returned with scoped internal tool shortcut.' },
        ];

  return (
    <div className="w-full h-full rounded-lg bg-[#081116] text-[#e6eff2] p-4 border border-[rgba(92,225,230,0.18)] font-mono-tech text-xs flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <span className="text-[#5ce1e6]">airtek.rag</span>
        <div className="flex gap-1">
          {steps.map((s, idx) => (
            <button
              key={s.tag}
              type="button"
              onClick={() => {
                playTactileClick(600 + idx * 55);
                setStep(idx as 0 | 1 | 2);
              }}
              className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                step === idx ? 'bg-[#3be8b0] text-[#071412] font-medium' : 'bg-white/10 text-[#9cb2be]'
              }`}
            >
              {s.btn}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2 flex-1">
        <div className="text-[11px] text-[#3c82e6]">{steps[step].tag}</div>
        <p className="text-sm leading-relaxed text-[#e6eff2]">{steps[step].text}</p>
      </div>
    </div>
  );
};
