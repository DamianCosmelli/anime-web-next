import { Anime } from '@/types/anime';

// Títulos de larga duración que distorsionan el ranking por score:
// acumulan votos históricos y no representan "anime en emisión" de temporada.
// La comparación es por subcadena, sin distinguir mayúsculas ni acentos.
export const EXCLUDED_TITLE_PATTERNS = [
    'one piece',
    'conan',
    'chibi maruko',
    'doraemon',
    'crayon shin-chan',
    'shin-chan',
    'sazae-san',
    'pocket monsters',
    'pokemon',
];

const normalize = (value?: string | null): string =>
    (value ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

export const isExcludedTitle = (anime: Anime): boolean => {
    const titles = [anime.title, anime.title_english, anime.title_japanese]
        .map(normalize)
        .filter((title) => title.length > 0);

    return EXCLUDED_TITLE_PATTERNS.some((pattern) =>
        titles.some((title) => title.includes(pattern))
    );
};
