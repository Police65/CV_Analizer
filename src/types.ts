import React from 'react';

export interface TimelineItem {
    icon: string;
    period: string;
    title: string;
    subtitle: string;
}

export interface TrainingItem {
    title: string;
    description: string;
}

export interface ExperienceItem {
    period: string;
    title: string;
    company: string;
    description: string[];
}

export interface Language {
    flag: string;
    lang: string;
    level: string;
}

export interface SkillsData {
    strong: string[];
    basic: string[];
    languages: Language[];
}

export interface ContactLink {
    href: string;
    icon: React.ReactNode;
    text: string;
    name: string;
}

export interface ResumeData {
    name: string;
    title: string;
    avatarUrl: string;
    about: string;
    experience: ExperienceItem[];
    education: TimelineItem[];
    training: TrainingItem[];
    skills: SkillsData;
    contact: {
        location: string;
        email: string;
        phone: string;
        links: ContactLink[];
    };
}

// --- Nuevos tipos para CV_Analizer ---

export interface JobOffer {
    company: string;
    role: string;
    description: string;
    requiredSkills: string[];
    requiredLanguages?: string[];
}

export interface MatchItem {
    requirement: string;
    cvSkill: string;
    score: number;
}

export interface MatchResult {
    matched: MatchItem[];
    unmatched: string[];
    overallScore: number;
}

export interface AIAnalysis {
    matchAnalysis: string;
    suggestedSkills: string[];
    missingSkills: string[];
    adaptedSummaryEs: string;
    adaptedSummaryEn: string;
    adaptedSummary?: string;
    relevantExperience: number[];
    suggestedSkillsOrder: string[];
    parsedCV?: {
        name: string;
        about: string;
        experience: ExperienceItem[];
        education: TimelineItem[];
        training: TrainingItem[];
    };
}

export type AppStep = 'input' | 'analyzing' | 'results' | 'preview';