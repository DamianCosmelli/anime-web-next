'use client';

import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Seasons } from '@/utils/seasonConverts';

const SEASON_KEYS = ['winter', 'spring', 'summer', 'fall'] as const;

export interface SeasonSelection {
    season: string;
    seasonYear: string;
}

interface AnimeSelectSeasonProps {
    season: string;
    seasonYear: string;
    years: number[];
    onChange: (selection: SeasonSelection) => void;
}

export const AnimeSelectSeason = ({ season, seasonYear, years, onChange }: AnimeSelectSeasonProps) => {
    // Posición del año elegido dentro del rango: define los extremos del paso.
    const yearIndex = years.findIndex((year) => year.toString() === seasonYear);
    const canGoBack = yearIndex > 0;
    const canGoForward = yearIndex >= 0 && yearIndex < years.length - 1;

    const changeYear = (index: number) => {
        const year = years[index];
        if (year === undefined) return;
        onChange({ season, seasonYear: year.toString() });
    };

    return (
        <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Temporada" className="flex flex-wrap items-center gap-2">
                {SEASON_KEYS.map((key) => {
                    const isActive = key === season;
                    return (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onChange({ season: key, seasonYear })}
                            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                                isActive
                                    ? 'bg-emerald-500 text-gray-950 shadow-lg shadow-emerald-500/20'
                                    : 'border border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
                            }`}
                        >
                            {Seasons[key]}
                        </button>
                    );
                })}
            </div>

            <div role="group" aria-label="Año" className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Año anterior"
                    onClick={() => changeYear(yearIndex - 1)}
                    disabled={!canGoBack}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                        canGoBack
                            ? 'bg-gray-800 text-gray-400 hover:bg-emerald-500/20 hover:text-emerald-400'
                            : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                    }`}
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                </button>

                <span className="px-4 py-2 bg-gray-800 rounded-lg text-gray-300 font-medium tabular-nums">
                    <span className="text-emerald-400">{seasonYear}</span>
                </span>

                <button
                    type="button"
                    aria-label="Año siguiente"
                    onClick={() => changeYear(yearIndex + 1)}
                    disabled={!canGoForward}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                        canGoForward
                            ? 'bg-gray-800 text-gray-400 hover:bg-emerald-500/20 hover:text-emerald-400'
                            : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                    }`}
                >
                    <ChevronRightIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
