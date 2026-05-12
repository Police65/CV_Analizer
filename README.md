# CV Analizer

Este es un proyecto rápido que hice para mi propio currículum. Es un analizador de currículums que identifica coincidencias con las ofertas de trabajo y crea un match perfecto entre tu CV y el puesto al que aplicas.

Esta herramienta es para mi uso personal y parte de mi portafolio de proyectos personales. Aún no está pensado para ser usado con cualquier tipo de currículum — actualmente funciona de forma óptima con mi formato de CV. Si sigo avanzando en este proyecto a futuro, podré hacer que sea compatible con todo tipo de currículums para poder generarlos manteniendo el mismo diseño en PDF. Esas serán las actualizaciones futuras.

El plan es convertirlo en una web completa y luego llevarlo a app de teléfono con Flutter.

**Licencia:** Este proyecto tiene una licencia restrictiva que prohíbe el uso, modificación y redistribución por terceros. Ver [LICENSE](./LICENSE) para más detalles.

---

## Stack

| Tecnología | Versión | Uso |
|---|---|---|
| React | 19.1.1 | UI |
| Vite | 6.2+ | Build tool |
| TypeScript | ~5.8.2 | Tipado |
| Tailwind CSS | 4.0 | Estilos (PostCSS plugin) |
| @react-pdf/renderer | 4.5.1 | Generación de PDF |
| pdfjs-dist | 5.1.91+ | Extracción de texto de PDFs |
| fuse.js | 7.0 | Fuzzy matching de skills |
| qrcode | 1.5.4 | QR en PDF generado |
| Ollama Cloud | — | Análisis de IA |

---

## Estructura del proyecto

```
CV_Analizer/
├── public/
│   └── fonts/
│       ├── inter-regular.ttf
│       └── inter-bold.ttf
├── src/
│   ├── components/
│   │   ├── Layout.tsx                # Shell: header, main, footer
│   │   ├── CvUpload.tsx              # Upload de PDF (drag & drop)
│   │   ├── JobForm.tsx               # Formulario de oferta laboral
│   │   ├── AnalysisDashboard.tsx     # Dashboard de resultados
│   │   ├── AdaptedCvPreview.tsx      # Preview + descarga del CV adaptado
│   │   ├── CvPdfDocument.tsx         # Componente @react-pdf (plantilla visual)
│   │   └── PdfSvgIcons.tsx           # Iconos SVG para el PDF
│   ├── services/
│   │   ├── ollamaService.ts          # Integración con Ollama Cloud API
│   │   ├── pdfParser.ts              # Extracción de texto con pdfjs-dist
│   │   ├── matcher.ts                # Fuzzy matching con fuse.js
│   │   └── cvAdapter.ts              # Construye ResumeData adaptado al puesto
│   ├── types.ts                      # Interfaces TypeScript
│   ├── i18n.tsx                      # Datos del CV original (es/en) + labels
│   ├── App.tsx                       # Orquestador principal (steps, state)
│   ├── index.tsx                      # Entry point
│   ├── index.css                     # Tailwind + estilos custom
│   └── vite-env.d.ts                 # Tipos de VITE_OLLAMA_API_KEY
├── .env.example                      # Template de API key
├── .gitignore
├── LICENSE
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts                    # Vite + Tailwind plugin + proxy CORS
```

---

## Flujo de la aplicación

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   PASO 1     │     │   PASO 2     │     │   PASO 3     │     │   PASO 4     │
│    Input     │────▶│  Analizando  │────▶│  Resultados  │────▶│  CV Adaptado │
│              │     │              │     │              │     │              │
│ • Subir PDF  │     │ • Matching   │     │ • Score ring │     │ • Preview    │
│ • Form oferta│     │   por texto  │     │ • Skills     │     │ • Reordena-  │
│ • Extraer    │     │ • Análisis   │     │   matched/   │     │   miento de │
│   skills IA  │     │   Ollama     │     │   unmatched  │     │   skills/exp │
│              │     │              │     │ • Análisis IA│     │ • Descarga   │
│              │     │              │     │ • Botón gen  │     │   PDF        │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
```

### Paso 1 — Input
1. El usuario sube un CV en PDF (drag & drop o selector de archivos)
2. `pdfParser.ts` extrae el texto del PDF usando `pdfjs-dist`
3. El usuario completa el formulario de oferta de trabajo:
   - **Empresa** (requerido)
   - **Rol/Puesto** (requerido)
   - **Descripción** del puesto (opcional)
   - **Skills requeridas** — se pueden agregar manualmente o extraer con IA desde la descripción
   - **Idiomas requeridos** (opcional)

### Paso 2 — Análisis dual

**Matching por texto (instantáneo)**
- `extractSkillsFromText()` busca skills conocidas en el texto del CV
- `matcher.ts` usa fuse.js (threshold 0.4) para comparar requisitos vs skills del CV
- Genera: skills que coinciden (con % similitud), skills faltantes, score general

**Análisis con IA (Ollama Cloud)**
- Solo se ejecuta si `VITE_OLLAMA_API_KEY` está configurada
- Envía texto del CV + datos de la oferta a `gpt-oss:120b`
- Recibe JSON con: matchAnalysis, suggestedSkills, missingSkills, adaptedSummary, relevantExperience, suggestedSkillsOrder, parsedCV

### Paso 3 — Dashboard de resultados
- Score circular de compatibilidad (0-100)
- Skills que coinciden (verde) y faltantes (rojo)
- Análisis cualitativo de IA
- Resumen adaptado sugerido
- Botón "Generar CV Adaptado"

### Paso 4 — CV Adaptado
- Se construye un `ResumeData` modificado reordenando skills y experiencia por relevancia
- Preview del resultado antes de descargar
- Descarga como PDF con la misma plantilla visual de CVhosting

---

## Configuración

### Variables de entorno

```bash
# .env (NO commitear — contiene tu API key)
VITE_OLLAMA_API_KEY=tu_api_key_aqui
```

```bash
# .env.example (SÍ commitear — template sin valor real)
VITE_OLLAMA_API_KEY=
```

### Modelos de Ollama Cloud disponibles

| Modelo | Uso recomendado |
|---|---|
| `gpt-oss:120b` | Default — buen balance calidad/velocidad |
| `qwen3-coder:480b` | Máxima calidad, más lento |
| `deepseek-v3.1:671b` | Análisis profundo, muy lento |
| `gpt-oss:20b` | Rápido, menor calidad |

---

## Proxy CORS

### Desarrollo

El proxy de Vite redirige `/api/ollama` a `https://ollama.com` para evitar CORS. Configurado en `vite.config.ts`.

### Producción (PENDIENTE)

El proxy de Vite solo funciona en desarrollo. Para producción se necesita un backend Express que proxye las llamadas. Ver `README-dev.md` para detalles técnicos.

---

## Comandos

```bash
npm install       # Instalar dependencias
npm run dev       # Desarrollo (con proxy CORS)
npm run build     # Build de producción
npm run preview   # Preview del build
```

---

## Roadmap

- [ ] Backend proxy para producción (Express)
- [ ] Compatibilidad con todo tipo de currículums
- [ ] App de teléfono con Flutter
- [ ] Soporte para CVs en imagen (OCR)
- [ ] Persistencia de análisis en localStorage
- [ ] Multi-CV: comparar un CV contra múltiples ofertas