import type { JobOffer, AIAnalysis } from '../types';

const OLLAMA_API_URL = import.meta.env.DEV ? '/api/ollama/api/chat' : 'https://ollama.com/api/chat';
const DEFAULT_MODEL = 'gpt-oss:120b';

function getApiKey(): string {
    return import.meta.env.VITE_OLLAMA_API_KEY || '';
}

export async function analyzeCvForJob(cvText: string, jobOffer: JobOffer): Promise<AIAnalysis> {
    const apiKey = getApiKey();

    if (!apiKey) {
        throw new Error('OLLAMA_API_KEY no configurada. Agrega VITE_OLLAMA_API_KEY al archivo .env');
    }

    const prompt = `Eres un analista experto de currículums. Analiza el siguiente currículum contra la oferta de trabajo y devuelve un JSON con la estructura exacta que se pide.

CURRÍCULUM:
${cvText}

OFERTA DE TRABAJO:
- Empresa: ${jobOffer.company}
- Rol: ${jobOffer.role}
- Descripción: ${jobOffer.description}
- Habilidades requeridas: ${jobOffer.requiredSkills.join(', ')}
${jobOffer.requiredLanguages?.length ? `- Idiomas requeridos: ${jobOffer.requiredLanguages.join(', ')}` : ''}

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta (sin texto adicional, sin markdown):
{
  "matchAnalysis": "Análisis cualitativo de qué tan bien el CV coincide con la oferta. Sé específico y honesto.",
  "suggestedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "adaptedSummaryEs": "Un resumen profesional adaptado al puesto en ESPAÑOL, destacando lo más relevante del CV para esta oferta específica. Máximo 3 líneas.",
  "adaptedSummaryEn": "A professional summary adapted to the job in ENGLISH, highlighting the most relevant CV points for this specific offer. Maximum 3 lines.",
  "relevantExperience": [0, 2],
  "suggestedSkillsOrder": ["skill1", "skill2", "skill3"],
  "parsedCV": {
    "name": "Nombre completo extraído del CV",
    "about": "Resumen o perfil profesional extraído",
    "experience": [{"period": "fechas", "title": "Cargo", "company": "Empresa", "description": ["tarea 1"]}],
    "education": [{"icon": "school", "period": "fechas", "title": "Título", "subtitle": "Institución"}],
    "training": [{"title": "Curso", "description": "Institución o detalle"}]
  }
}

Reglas:
- "suggestedSkills": skills del CV que son relevantes para el puesto aunque no estén en los requisitos exactos
- "missingSkills": skills requeridos que el CV no cubre
- "adaptedSummaryEs": resumen adaptado al puesto redactado completamente en Español.
- "adaptedSummaryEn": resumen adaptado al puesto redactado completamente en Inglés.
- "relevantExperience": índices (0-based) de las experiencias del CV ordenadas por relevancia al puesto
- "suggestedSkillsOrder": lista completa de skills ordenados por relevancia para este puesto
- "parsedCV": Extrae la información literal del CV subido. Si falta algún dato, déjalo vacío. En education, usa siempre el icon "school".`;

    const response = await fetch(OLLAMA_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: DEFAULT_MODEL,
            messages: [{ role: 'user', content: prompt }],
            stream: false,
            format: 'json',
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const content = data.message?.content || data.content || '';

    try {
        const analysis = JSON.parse(content) as AIAnalysis;
        return analysis;
    } catch {
        throw new Error(`No se pudo parsear la respuesta de Ollama como JSON. Respuesta: ${content.slice(0, 200)}...`);
    }
}

export function isApiKeyConfigured(): boolean {
    return !!getApiKey();
}

export async function extractSkillsFromDescription(role: string, description: string): Promise<string[]> {
    const apiKey = getApiKey();

    if (!apiKey) {
        throw new Error('OLLAMA_API_KEY no configurada');
    }

    const prompt = `Eres un experto en recursos humanos y tecnología. A partir de la siguiente descripción de puesto de trabajo, extrae SOLO las habilidades técnicas y competencias que se requieren para el rol.

Rol: ${role}

Descripción de la oferta:
${description}

Responde ÚNICAMENTE con un JSON válido (sin texto adicional, sin markdown) con esta estructura:
{
  "skills": ["skill1", "skill2", "skill3"]
}

Reglas:
- Incluye habilidades técnicas específicas (lenguajes, frameworks, herramientas, plataformas)
- Incluye competencias blandas solo si se mencionan explícitamente
- Usa nombres estándar: "React" no "react.js", "TypeScript" no "typescript", "Node.js" no "node"
- No inventes habilidades que no estén implícitas o explícitas en la descripción
- Máximo 20 habilidades, ordenadas por importancia`;

    const response = await fetch(OLLAMA_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: DEFAULT_MODEL,
            messages: [{ role: 'user', content: prompt }],
            stream: false,
            format: 'json',
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const content = data.message?.content || data.content || '';

    try {
        const parsed = JSON.parse(content);
        return parsed.skills || [];
    } catch {
        throw new Error(`No se pudo parsear la respuesta de Ollama como JSON.`);
    }
}