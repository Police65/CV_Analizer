import type { ResumeData, AIAnalysis, MatchResult, JobOffer } from '../types';

export function buildAdaptedResumeData(
    baseData: ResumeData,
    aiAnalysis: AIAnalysis | null,
    textMatch: MatchResult,
    jobOffer: JobOffer,
    lang: 'es' | 'en'
): ResumeData {
    const adapted: ResumeData = { ...baseData };

    // Adapt title to the target role
    if (jobOffer.role) {
        adapted.title = jobOffer.role;
    }

    // Adapt summary/about using AI suggestion based on target language
    if (aiAnalysis) {
        if (lang === 'en' && aiAnalysis.adaptedSummaryEn) {
            adapted.about = aiAnalysis.adaptedSummaryEn;
        } else if (lang === 'es' && aiAnalysis.adaptedSummaryEs) {
            adapted.about = aiAnalysis.adaptedSummaryEs;
        } else if (aiAnalysis.adaptedSummary) {
            adapted.about = aiAnalysis.adaptedSummary;
        }
    }

    // If Ollama parsed the CV, use that data as the source of truth for experience/education/training
    // This ensures relevantExperience indices match the parsed data, not the hardcoded i18n data
    if (aiAnalysis?.parsedCV) {
        if (aiAnalysis.parsedCV.experience?.length) {
            adapted.experience = [...aiAnalysis.parsedCV.experience];
        }
        if (aiAnalysis.parsedCV.education?.length) {
            adapted.education = [...aiAnalysis.parsedCV.education];
        }
        if (aiAnalysis.parsedCV.training?.length) {
            adapted.training = [...aiAnalysis.parsedCV.training];
        }
        if (aiAnalysis.parsedCV.name) {
            adapted.name = aiAnalysis.parsedCV.name;
        }
        if (aiAnalysis.parsedCV.about && !aiAnalysis.adaptedSummary) {
            adapted.about = aiAnalysis.parsedCV.about;
        }
    }

    // Reorder skills: put matched/relevant skills first
    const skillsOrder = aiAnalysis?.suggestedSkillsOrder;
    const missingSkills = aiAnalysis?.missingSkills || textMatch.unmatched || [];

    if (skillsOrder && skillsOrder.length > 0) {
        const orderedSet = new Set(skillsOrder);
        const remaining = adapted.skills.strong.filter(s => !orderedSet.has(s));
        const remainingBasic = adapted.skills.basic.filter(s => !orderedSet.has(s));
        
        // Include skills that are suggested and exist in the original CV
        const existingInOrder = skillsOrder.filter(s => adapted.skills.strong.includes(s) || adapted.skills.basic.includes(s));
        
        // Add missing skills from the job offer that are not in the CV
        const skillsToAdd = missingSkills.filter(s => !adapted.skills.strong.includes(s) && !adapted.skills.basic.includes(s));

        adapted.skills = {
            ...adapted.skills,
            strong: [...skillsToAdd, ...existingInOrder, ...remaining],
            basic: remainingBasic,
        };
    } else {
        // Fallback: use text match to reorder — matched skills first
        const matchedSkillNames = new Set(textMatch.matched.map(m => m.cvSkill));
        const matchedStrong = adapted.skills.strong.filter(s => matchedSkillNames.has(s));
        const unmatchedStrong = adapted.skills.strong.filter(s => !matchedSkillNames.has(s));
        const matchedBasic = adapted.skills.basic.filter(s => matchedSkillNames.has(s));
        const unmatchedBasic = adapted.skills.basic.filter(s => !matchedSkillNames.has(s));
        
        const skillsToAdd = missingSkills.filter(s => !adapted.skills.strong.includes(s) && !adapted.skills.basic.includes(s));

        adapted.skills = {
            ...adapted.skills,
            strong: [...skillsToAdd, ...matchedStrong, ...unmatchedStrong],
            basic: [...matchedBasic, ...unmatchedBasic],
        };
    }

    // Reorder experience: most relevant first
    const expOrder = aiAnalysis?.relevantExperience;
    if (expOrder && expOrder.length > 0 && adapted.experience.length > 0) {
        const reordered = expOrder
            .filter(i => i >= 0 && i < adapted.experience.length)
            .map(i => adapted.experience[i]);
        const included = new Set(expOrder.filter(i => i >= 0 && i < adapted.experience.length));
        const remaining = adapted.experience.filter((_, i) => !included.has(i));
        adapted.experience = [...reordered, ...remaining];
    }

    return adapted;
}