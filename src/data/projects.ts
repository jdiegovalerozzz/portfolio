import type { Locale } from '../i18n/dictionaries';

export type ProjectCategory = 'backend' | 'ai';
export type PreviewType = 'warden' | 'vision' | 'rag';

export interface ProjectMediaItem {
  type: 'image' | 'video';
  src: string;
}

export interface ProjectLocalizedContent {
  title: string;
  tagline: string;
  status: string;
  summary: string;
  challenge: string;
  architecture: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  mediaPrefix: string;
  category: ProjectCategory;
  previewType: PreviewType;
  year: string;
  publicUrl?: string;
  codeSnippet?: string;
  content: Record<Locale, ProjectLocalizedContent>;
}

export const projects: ProjectItem[] = [
  {
    id: 'warden',
    mediaPrefix: 'warden',
    category: 'backend',
    previewType: 'warden',
    year: '2025',
    publicUrl: 'https://github.com/jdiegovalerozzz/warden-logger-js',
    codeSnippet: `import express from 'express';
import { Warden } from 'warden-logger';

const app = express();
const warden = new Warden();

app.use(warden.middleware());
app.use('/warden', warden.router());`,
    content: {
      en: {
        title: 'Warden Logger',
        tagline: 'Self-Hosted HTTP Logging & Monitoring Middleware',
        status: 'Open Source · GitHub',
        summary:
          'Framework-agnostic observability library for Node.js REST APIs (Express and Fastify) that captures HTTP traffic and embeds a real-time monitoring dashboard.',
        challenge:
          'Adding request visibility to Node.js APIs often requires external collectors or cloud APM agents when teams just need clean, self-hosted traffic inspection.',
        architecture:
          'Middleware and Fastify hooks intercept request/response metadata and masked bodies, flushing in batches to memory, SQLite (WAL), or PostgreSQL (JSONB) alongside an embedded single-file Vue UI at /warden.',
        highlights: [
          'Framework-agnostic adapters for both Express and Fastify.',
          'Configurable storage strategies: in-memory, SQLite WAL, or PostgreSQL JSONB.',
          'Config-driven field masking (password, token, secret) and path exclusions.',
        ],
      },
      es: {
        title: 'Warden Logger',
        tagline: 'Middleware Autoalojado de Logs y Monitoreo HTTP',
        status: 'Open Source · GitHub',
        summary:
          'Librería de observabilidad agnóstica de framework para APIs REST en Node.js (Express y Fastify) que captura tráfico HTTP e incluye un dashboard embebido en tiempo real.',
        challenge:
          'Tener visibilidad de peticiones en APIs Node.js suele exigir colectores externos o agentes APM pesados cuando solo necesitas inspección autoalojada y directa.',
        architecture:
          'Middleware y hooks para Fastify interceptan metadatos y cuerpos enmascarados, escribiendo por lotes en memoria, SQLite (WAL) o PostgreSQL (JSONB) junto a una UI embebida en /warden.',
        highlights: [
          'Adaptadores nativos tanto para Express como para Fastify.',
          'Estrategias de almacenamiento intercambiables: memoria, SQLite WAL y PostgreSQL JSONB.',
          'Enmascaramiento configurable de campos sensibles y exclusión de rutas vía logger.config.json.',
        ],
      },
    },
  },
  {
    id: 'visual-ai-security',
    mediaPrefix: 'visual-ai',
    category: 'ai',
    previewType: 'vision',
    year: '2025',
    content: {
      en: {
        title: 'Visual AI Security System',
        tagline: 'Suspicious & Hazardous Activity Detection',
        status: 'Private Deployment',
        summary:
          'Real-time computer vision system running on edge nodes (Raspberry Pi 5) to detect threats and dangerous activity across camera feeds with configurable thresholds and siren control.',
        challenge:
          'Raw frame-by-frame object detection triggers noisy false alarms whenever lighting shifts or motion passes briefly near boundaries.',
        architecture:
          'Edge inference workers evaluate live video streams using multi-level fuzzy thresholds (Low, Medium, High), temporal smoothing, cooldown rules, and evidence capture dispatch.',
        highlights: [
          'Live stream view with severity levels, edge fuzzy thresholds, and evidence capture.',
          'Configurable sensitivity profiles (Silent, Normal, Strict) with angle and proximity bounds.',
          'Remote siren control panel with safety hold confirmation and audit history.',
        ],
      },
      es: {
        title: 'Sistema de Seguridad con IA Visual',
        tagline: 'Detección de Actividad Sospechosa y Peligrosa',
        status: 'Despliegue Privado',
        summary:
          'Sistema de visión por computadora en tiempo real sobre nodos edge (Raspberry Pi 5) para detectar amenazas y actividad peligrosa con umbrales configurables y control de sirena.',
        challenge:
          'Detectar objetos cuadro por cuadro genera demasiadas falsas alarmas ante cambios de luz o movimientos breves cerca de los límites.',
        architecture:
          'Workers de inferencia edge evalúan flujos en vivo mediante umbrales difusos por nivel (Bajo, Medio, Alto), suavizado temporal, reglas de cooldown y registro de evidencia.',
        highlights: [
          'Vista en vivo con severidad por niveles, umbrales edge/fuzzy y captura de evidencia.',
          'Perfiles de sensibilidad (Silencioso, Normal, Estricto) con ángulo, proximidad y cooldown.',
          'Panel remoto de sirena con confirmación de seguridad e historial de comandos.',
        ],
      },
    },
  },
  {
    id: 'airtek-platform',
    mediaPrefix: 'airtek',
    category: 'ai',
    previewType: 'rag',
    year: '2025',
    content: {
      en: {
        title: 'Airtek Internal Platform',
        tagline: 'Enterprise Portal, RAG Assistant & AD Auth',
        status: 'Internal Corporate System',
        summary:
          'Unified internal workspace built for Airtek, combining Active Directory authentication, operational network utilities, and a grounded RAG knowledge assistant.',
        challenge:
          'Internal teams worked across scattered network tools and static procedures, slowing down troubleshooting while requiring strict corporate access control.',
        architecture:
          'Backend gateway authenticating against Active Directory groups to scope internal tools (BGP sessions, OLT equipment, URL checks, messaging bots) alongside a RAG assistant over indexed SOPs.',
        highlights: [
          'Active Directory authentication with group-scoped access to operational modules.',
          'Knowledge Assistant (RAG) answering queries grounded in indexed company procedures.',
          'Single unified interface for network diagnostics, internal bots, and documentation.',
        ],
      },
      es: {
        title: 'Plataforma Interna Airtek',
        tagline: 'Portal Corporativo, Asistente RAG & Auth AD',
        status: 'Uso Interno Corporativo',
        summary:
          'Espacio interno unificado para Airtek que integra autenticación con Active Directory, herramientas operativas de red y un asistente de conocimiento con RAG.',
        challenge:
          'Los equipos operaban entre herramientas dispersas y manuales estáticos, haciendo lentas las consultas técnicas mientras se exigía control estricto de acceso.',
        architecture:
          'Gateway backend conectado a Active Directory para filtrar acceso a utilidades internas (sesiones BGP, equipos OLT, sondeo, bots) junto a un asistente RAG sobre documentación indexada.',
        highlights: [
          'Autenticación contra Active Directory y permisos por grupo para módulos operativos.',
          'Asistente de conocimiento RAG anclado en procedimientos y comandos indexados.',
          'Interfaz única para diagnóstico de red, bots internos y consulta documental.',
        ],
      },
    },
  },
];
