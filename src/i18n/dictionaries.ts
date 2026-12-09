export type Locale = 'en' | 'es';

export interface StoryMilestone {
  id: string;
  beat: 'roots' | 'ai-workflows' | 'warden' | 'visual-ai' | 'airtek';
  label: string;
  title: string;
  summary: string;
  projectId?: string;
}

export interface EngineeringPrinciple {
  id: string;
  title: string;
  thesis: string;
  practice: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    story: string;
    principles: string;
    work: string;
    contact: string;
    soundOn: string;
    soundOff: string;
    langSwitchLabel: string;
  };
  hero: {
    availability: string;
    name: string;
    handle: string;
    role: string;
    headline: string;
    summary: string;
    primaryCta: string;
    secondaryCta: string;
    scrollPrompt: string;
    instrumentCaption: string;
    modeLabels: Record<'hero' | 'roots' | 'ai-workflows' | 'warden' | 'visual-ai' | 'airtek', string>;
  };
  transition: {
    statement: string;
    sub: string;
  };
  story: {
    heading: string;
    intro: string;
    inspectProject: string;
    milestones: StoryMilestone[];
  };
  principles: {
    heading: string;
    subtitle: string;
    items: EngineeringPrinciple[];
  };
  work: {
    heading: string;
    subtitle: string;
    notice: string;
    filters: {
      all: string;
      backend: string;
      ai: string;
    };
    prevCard: string;
    nextCard: string;
    autoLabel: string;
    pausedLabel: string;
    openCaseStudy: string;
    closeCaseStudy: string;
    architectureHeading: string;
    challengeHeading: string;
    highlightsHeading: string;
    codeHeading: string;
    viewRepoLabel: string;
    realCaptureTab: string;
    interactiveTab: string;
    statusHeading: string;
  };
  process: {
    heading: string;
    subtitle: string;
    steps: ProcessStep[];
  };
  contact: {
    heading: string;
    subtitle: string;
    copyEmail: string;
    copiedEmail: string;
    sendEmail: string;
    whatsapp: string;
    github: string;
    linkedin: string;
    footerYearName: string;
  };
  guide: {
    name: string;
    role: string;
    toggleLabel: string;
    nextTip: string;
    closeLabel: string;
    tips: string[];
    actions: {
      story: string;
      work: string;
      contact: string;
    };
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    meta: {
      title: 'Juan Diego Valero | Fullstack & AI Engineer',
      description:
        'Portfolio of Juan Diego Valero (@jdiegovalero). Fullstack and AI Engineer building backend APIs, AI workflows, RAG assistants, computer vision security, and open-source observability.',
    },
    nav: {
      story: 'Story',
      principles: 'Approach',
      work: 'Work',
      contact: 'Contact',
      soundOn: 'Sound on',
      soundOff: 'Sound off',
      langSwitchLabel: 'Switch to Spanish',
    },
    hero: {
      availability: 'Open to select engineering projects',
      name: 'Juan Diego Valero',
      handle: '@jdiegovalero',
      role: 'Fullstack & AI Engineer',
      headline: 'Backend architecture, AI workflows, and systems built beneath the surface.',
      summary:
        'Focused on backend engineering and applied AI workflows: building RAG assistants, real-time computer vision security pipelines, open-source monitoring middleware, and dependable web platforms.',
      primaryCta: 'Inspect Work',
      secondaryCta: 'Get in touch',
      scrollPrompt: 'Scroll to explore the systems',
      instrumentCaption: 'Pointer & scroll synced',
      modeLabels: {
        hero: 'Standby Telemetry',
        roots: 'Backend Core',
        'ai-workflows': 'AI Engineering & Workflows',
        warden: 'Warden Logger',
        'visual-ai': 'Visual AI Security',
        airtek: 'Airtek Platform',
      },
    },
    transition: {
      statement: 'Most of the real work happens beneath the interface.',
      sub: 'Scroll down to trace the systems behind each build, from backend foundations and AI workflows to deployed platforms.',
    },
    story: {
      heading: 'Engineering Path & Core Work',
      intro: 'As you scroll through each stage, the 3D scene updates to reflect that system.',
      inspectProject: 'Read architecture notes',
      milestones: [
        {
          id: 'roots',
          beat: 'roots',
          label: 'Foundation',
          title: 'Backend APIs, data integrity, and production discipline',
          summary:
            'My background is rooted in backend systems: designing explicit service boundaries, predictable latency, and codebases that remain clear months after launch.',
        },
        {
          id: 'ai-workflows',
          beat: 'ai-workflows',
          label: 'AI Engineering',
          title: 'AI engineering, RAG pipelines, and automated workflows',
          summary:
            'I build practical AI workflows with retrieval grounding, structured tool calling, permission scoping, and deterministic validation so models operate reliably in production.',
        },
        {
          id: 'warden',
          beat: 'warden',
          label: 'Open Source',
          title: 'Warden Logger',
          summary:
            'Self-hosted logging and monitoring middleware for Express and Fastify APIs. Captures masked HTTP traffic into SQLite, Postgres, or memory with an embedded real-time dashboard.',
          projectId: 'warden',
        },
        {
          id: 'visual-ai',
          beat: 'visual-ai',
          label: 'Computer Vision',
          title: 'Visual AI Security System',
          summary:
            'Real-time computer vision pipeline analyzing live edge camera streams for suspicious and dangerous activity, combining inference, zone thresholds, and siren alerting.',
          projectId: 'visual-ai-security',
        },
        {
          id: 'airtek',
          beat: 'airtek',
          label: 'Enterprise',
          title: 'Airtek Internal Platform',
          summary:
            'Internal company hub unifying employee access to operational network tools behind Active Directory authentication, paired with a grounded RAG knowledge assistant.',
          projectId: 'airtek-platform',
        },
      ],
    },
    principles: {
      heading: 'How I Engineer Systems',
      subtitle: 'Select a topic to read how I approach reliability and system design.',
      items: [
        {
          id: 'observability',
          title: 'Observability before guesswork',
          thesis: 'If a service cannot explain why it slowed down at 03:00, it is not finished.',
          practice:
            'From building Warden Logger to tracking edge inference latency, structured request logs, masked payloads, and health checks belong in production from day one.',
        },
        {
          id: 'grounded-ai',
          title: 'AI grounded in real context',
          thesis: 'Models only deliver value inside deterministic, permission-aware pipelines.',
          practice:
            'In RAG systems and security vision pipelines, Active Directory scoping, verifiable document grounding, and temporal consensus matter far more than prompt hype.',
        },
        {
          id: 'backend-rigor',
          title: 'Backend contracts shape UX',
          thesis: 'Fast interfaces start with clean schemas, explicit error states, and lean IO.',
          practice:
            'Careful API and data modeling eliminates frontend workarounds and keeps internal enterprise tools dependable under daily operational load.',
        },
        {
          id: 'throughput-resilience',
          title: 'Resilient throughput & storage',
          thesis: 'Monitoring and AI workers should never become the bottleneck of the host.',
          practice:
            'I rely on batch writes, SQLite WAL mode, non-blocking queues, and edge threshold smoothing so heavy pipelines stay responsive under pressure.',
        },
        {
          id: 'end-to-end',
          title: 'End-to-end ownership',
          thesis: 'One coherent thread from auth middleware to the deployed interface.',
          practice:
            'Whether delivering an internal corporate platform or an open-source developer tool, I stay accountable for system reliability, security, and final usability.',
        },
      ],
    },
    work: {
      heading: 'Selected Systems',
      subtitle: 'Interactive deck showcasing live builds, captures, and system architectures.',
      notice:
        'Most platforms operate behind corporate networks or private deployments. Flip through the deck to inspect real captures and architecture details.',
      filters: {
        all: 'All',
        backend: 'Backend & OSS',
        ai: 'AI & Vision',
      },
      prevCard: 'Previous',
      nextCard: 'Next',
      autoLabel: 'Auto',
      pausedLabel: 'Paused',
      openCaseStudy: 'Read architecture',
      closeCaseStudy: 'Close',
      architectureHeading: 'System Architecture',
      challengeHeading: 'Problem & Constraints',
      highlightsHeading: 'Key Decisions',
      codeHeading: 'Usage Example',
      viewRepoLabel: 'View on GitHub',
      realCaptureTab: 'Capture',
      interactiveTab: 'Dashboard View',
      statusHeading: 'Status',
    },
    process: {
      heading: 'Working Together',
      subtitle: 'Clear technical progression from architecture sketch to production.',
      steps: [
        {
          title: 'Scope & Architecture',
          description:
            'Map constraints, auth boundaries, data flows, and AI or backend tradeoffs before writing boilerplate.',
        },
        {
          title: 'Iterative Build',
          description:
            'Ship typed services, observable pipelines, and responsive interfaces in verifiable milestones.',
        },
        {
          title: 'Hardening & Delivery',
          description:
            'Performance tuning, security validation, clear documentation, and smooth handoff.',
        },
      ],
    },
    contact: {
      heading: 'Let’s build something solid.',
      subtitle:
        'Available for backend engineering, AI workflows, RAG systems, computer vision pipelines, and bespoke fullstack work.',
      copyEmail: 'Copy email',
      copiedEmail: 'Email copied',
      sendEmail: 'Send email',
      whatsapp: 'WhatsApp',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      footerYearName: '2026 Juan Diego Valero.',
    },
    guide: {
      name: 'Tachi',
      role: 'Guide',
      toggleLabel: 'Toggle assistant guide',
      nextTip: 'Next note',
      closeLabel: 'Minimize',
      tips: [
        'Scroll through the Story section on the left to sync the 3D scene with each project.',
        'Looking for backend observability? Inspect Warden Logger in the interactive deck below.',
        'Click any card peeking behind the main system in Selected Systems to bring it forward.',
      ],
      actions: {
        story: 'Story',
        work: 'Work',
        contact: 'Contact',
      },
    },
  },
  es: {
    meta: {
      title: 'Juan Diego Valero | Fullstack & AI Engineer',
      description:
        'Portafolio de Juan Diego Valero (@jdiegovalero). Desarrollador Fullstack e Ingeniero de IA especializado en backend, flujos de IA, asistentes RAG, visión artificial y observabilidad open-source.',
    },
    nav: {
      story: 'Recorrido',
      principles: 'Enfoque',
      work: 'Proyectos',
      contact: 'Contacto',
      soundOn: 'Sonido activo',
      soundOff: 'Sonido apagado',
      langSwitchLabel: 'Switch to English',
    },
    hero: {
      availability: 'Disponible para proyectos selectos',
      name: 'Juan Diego Valero',
      handle: '@jdiegovalero',
      role: 'Fullstack & AI Engineer',
      headline: 'Arquitectura backend, flujos de IA y sistemas construidos bajo la superficie.',
      summary:
        'Enfocado en ingeniería backend y flujos de IA aplicada: diseño asistentes RAG en producción, pipelines de seguridad con visión artificial en tiempo real, middleware open-source de monitoreo y plataformas web confiables.',
      primaryCta: 'Ver proyectos',
      secondaryCta: 'Contactar',
      scrollPrompt: 'Haz scroll para explorar los sistemas',
      instrumentCaption: 'Cursor y scroll sincronizados',
      modeLabels: {
        hero: 'Telemetría Base',
        roots: 'Núcleo Backend',
        'ai-workflows': 'AI Engineering & Workflows',
        warden: 'Warden Logger',
        'visual-ai': 'Seguridad IA Visual',
        airtek: 'Plataforma Airtek',
      },
    },
    transition: {
      statement: 'La parte más importante ocurre debajo de la interfaz.',
      sub: 'Sigue bajando para explorar la arquitectura detrás de cada desarrollo, desde bases backend y flujos de IA hasta sistemas desplegados.',
    },
    story: {
      heading: 'Recorrido Técnico & Proyectos',
      intro: 'A medida que avanzas por cada etapa, la escena 3D se sincroniza con ese sistema.',
      inspectProject: 'Ver arquitectura',
      milestones: [
        {
          id: 'roots',
          beat: 'roots',
          label: 'Base Técnica',
          title: 'APIs backend, integridad de datos y rigor en producción',
          summary:
            'Mi experiencia nace en el desarrollo backend: límites claros entre servicios, latencia predecible y código mantenible meses después del despliegue.',
        },
        {
          id: 'ai-workflows',
          beat: 'ai-workflows',
          label: 'Ingeniería de IA',
          title: 'AI engineering, pipelines RAG y flujos automatizados',
          summary:
            'Diseño flujos prácticos de IA con recuperación documental (RAG), uso estructurado de herramientas, control de permisos y validación determinista para operar en producción.',
        },
        {
          id: 'warden',
          beat: 'warden',
          label: 'Open Source',
          title: 'Warden Logger',
          summary:
            'Middleware autoalojado de logging y monitoreo para Express y Fastify. Captura tráfico HTTP enmascarado en SQLite, Postgres o memoria con dashboard embebido.',
          projectId: 'warden',
        },
        {
          id: 'visual-ai',
          beat: 'visual-ai',
          label: 'Visión Artificial',
          title: 'Sistema de Seguridad con IA Visual',
          summary:
            'Pipeline de visión por computadora en tiempo real sobre dispositivos edge para detectar actividad sospechosa y peligrosa, con umbrales configurables y control de sirena.',
          projectId: 'visual-ai-security',
        },
        {
          id: 'airtek',
          beat: 'airtek',
          label: 'Empresarial',
          title: 'Plataforma Interna Airtek',
          summary:
            'Portal corporativo que centraliza utilidades operativas de red tras autenticación Active Directory, junto a un asistente de conocimiento con RAG sobre manuales internos.',
          projectId: 'airtek-platform',
        },
      ],
    },
    principles: {
      heading: 'Cómo Diseño Sistemas',
      subtitle: 'Selecciona un tema para ver cómo abordo la ingeniería y confiabilidad.',
      items: [
        {
          id: 'observability',
          title: 'Observabilidad antes de suponer',
          thesis: 'Si un servicio no puede explicar por qué se degradó a las 3:00 AM, aún no está terminado.',
          practice:
            'Desde construir Warden Logger hasta medir latencia de inferencia en edge, los logs estructurados, datos enmascarados y trazas HTTP van desde el día uno.',
        },
        {
          id: 'grounded-ai',
          title: 'IA anclada en contexto real',
          thesis: 'Los modelos solo aportan valor dentro de pipelines deterministas y con permisos claros.',
          practice:
            'En asistentes RAG y detección visual, los permisos por grupo de Active Directory, respaldo documental y consenso temporal pesan mucho más que el hype.',
        },
        {
          id: 'backend-rigor',
          title: 'El backend define la experiencia',
          thesis: 'Las interfaces rápidas nacen de contratos limpios, errores claros y payloads ligeros.',
          practice:
            'Modelar bien APIs y datos evita parches en el frontend y mantiene estables las herramientas internas bajo uso operativo diario.',
        },
        {
          id: 'throughput-resilience',
          title: 'Rendimiento y persistencia resiliente',
          thesis: 'El monitoreo o los workers de IA nunca deben convertirse en el cuello de botella.',
          practice:
            'Uso escritura por lotes, SQLite en modo WAL, colas no bloqueantes y suavizado temporal en edge para que el sistema responda firme bajo carga.',
        },
        {
          id: 'end-to-end',
          title: 'Criterio de extremo a extremo',
          thesis: 'Una misma línea coherente desde la autenticación hasta la interfaz desplegada.',
          practice:
            'Tanto en un portal corporativo interno como en una herramienta open-source, me responsabilizo por la solidez técnica, seguridad y usabilidad final.',
        },
      ],
    },
    work: {
      heading: 'Sistemas Seleccionados',
      subtitle: 'Mazo interactivo con capturas reales y arquitectura de cada proyecto.',
      notice:
        'La mayoría de estas plataformas operan en redes privadas o despliegues internos. Recorre las cartas para ver sus capturas reales y detalles técnicos.',
      filters: {
        all: 'Todos',
        backend: 'Backend & OSS',
        ai: 'IA & Visión',
      },
      prevCard: 'Anterior',
      nextCard: 'Siguiente',
      autoLabel: 'Auto',
      pausedLabel: 'Pausado',
      openCaseStudy: 'Ver arquitectura',
      closeCaseStudy: 'Cerrar',
      architectureHeading: 'Arquitectura del Sistema',
      challengeHeading: 'Reto & Restricciones',
      highlightsHeading: 'Decisiones Clave',
      codeHeading: 'Ejemplo de Uso',
      viewRepoLabel: 'Ver en GitHub',
      realCaptureTab: 'Captura',
      interactiveTab: 'Vista Simulada',
      statusHeading: 'Estado',
    },
    process: {
      heading: 'Cómo Trabajamos',
      subtitle: 'Avance técnico claro desde el diseño de arquitectura hasta producción.',
      steps: [
        {
          title: 'Alcance & Arquitectura',
          description:
            'Definimos restricciones, límites de autenticación, flujo de datos y trade-offs antes de escribir código repetitivo.',
        },
        {
          title: 'Construcción Iterativa',
          description:
            'Servicios tipados, pipelines observables e interfaces responsivas en entregas fáciles de validar.',
        },
        {
          title: 'Ajuste & Entrega',
          description:
            'Optimización de rendimiento, revisión de seguridad, documentación clara y entrega lista para operar.',
        },
      ],
    },
    contact: {
      heading: 'Construyamos algo sólido.',
      subtitle:
        'Disponible para desarrollo backend, flujos de IA, sistemas RAG, pipelines de visión artificial y proyectos fullstack a medida.',
      copyEmail: 'Copiar correo',
      copiedEmail: 'Correo copiado',
      sendEmail: 'Enviar correo',
      whatsapp: 'WhatsApp',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      footerYearName: '2026 Juan Diego Valero.',
    },
    guide: {
      name: 'Tachi',
      role: 'Guía',
      toggleLabel: 'Abrir guía asistente',
      nextTip: 'Siguiente nota',
      closeLabel: 'Minimizar',
      tips: [
        'Al bajar por la sección de Recorrido a la izquierda, la escena 3D se sincroniza con cada proyecto.',
        '¿Buscas observabilidad backend? Revisa Warden Logger en el mazo de proyectos abajo.',
        'Haz clic en cualquiera de las cartas apiladas en Sistemas Seleccionados para pasarla al frente.',
      ],
      actions: {
        story: 'Recorrido',
        work: 'Proyectos',
        contact: 'Contacto',
      },
    },
  },
};

export function getAlternateLocalePath(targetLocale: Locale): string {
  return targetLocale === 'es' ? '/es/' : '/';
}
