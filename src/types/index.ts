import type { CSSProperties } from "react";

export type Entry = {
    date: string;
    energy: number;
    sleep: number;
    pain: number;
    stress: number;
    symptoms: string[];
    triggers: string[]; 
    ts: number;
}

export type Medication = {
    id: number;
    name: string;
    time: string;
    status: 'taken' | 'missed' | 'upcoming';
}

export type AppView = 'dashboard' | 'trends' | 'log';

export interface CustomCSSProperties extends CSSProperties {
  [key: `--${string}`]: string | number | undefined;
}