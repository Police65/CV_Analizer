import Fuse from 'fuse.js';
import type { MatchItem, MatchResult } from '../types';

export function matchSkills(requirements: string[], cvSkills: string[]): MatchResult {
    const fuse = new Fuse(cvSkills, {
        keys: ['name'],
        threshold: 0.4,
        includeScore: true,
        ignoreLocation: true,
    });

    // Use Fuse for simple string array — wrap/unwrap
    const fuseIndex = new Fuse(
        cvSkills.map((name) => ({ name })),
        { keys: ['name'], threshold: 0.4, includeScore: true, ignoreLocation: true }
    );

    const matched: MatchItem[] = [];
    const unmatched: string[] = [];
    const matchedCvSkills = new Set<string>();

    for (const req of requirements) {
        const results = fuseIndex.search(req);
        if (results.length > 0 && (results[0].score ?? 1) <= 0.4) {
            const best = results[0];
            const cvSkillName = best.item.name;
            if (!matchedCvSkills.has(cvSkillName)) {
                matched.push({
                    requirement: req,
                    cvSkill: cvSkillName,
                    score: Math.round((1 - (best.score ?? 0)) * 100),
                });
                matchedCvSkills.add(cvSkillName);
            }
        } else {
            unmatched.push(req);
        }
    }

    const overallScore = requirements.length > 0
        ? Math.round((matched.length / requirements.length) * 100)
        : 0;

    return { matched, unmatched, overallScore };
}