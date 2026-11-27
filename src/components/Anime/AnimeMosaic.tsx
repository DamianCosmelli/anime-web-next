'use client';

import { Anime } from '@/types/anime';
import { AnimeMosaicTile } from './AnimeMosaicTile';

// Cada patrón tesela su grilla sin huecos. Se combinan por índice:
// 2 columnas (móvil), 4 (tablet) y 6 (escritorio). El ciclo completo
// se repite cada 12 celdas (mcm de 6, 6 y 12).
const BASE_PATTERN = [
    'col-span-2 row-span-2',
    'col-span-1 row-span-2',
    'col-span-1 row-span-2',
    'col-span-2 row-span-1',
    'col-span-1 row-span-1',
    'col-span-1 row-span-1',
];

const MD_PATTERN = [
    'md:col-span-2 md:row-span-2',
    'md:col-span-2 md:row-span-1',
    'md:col-span-1 md:row-span-1',
    'md:col-span-1 md:row-span-1',
    'md:col-span-2 md:row-span-1',
    'md:col-span-2 md:row-span-1',
];

const LG_PATTERN = [
    'lg:col-span-3 lg:row-span-2',
    'lg:col-span-3 lg:row-span-1',
    'lg:col-span-2 lg:row-span-1',
    'lg:col-span-1 lg:row-span-1',
    'lg:col-span-2 lg:row-span-2',
    'lg:col-span-1 lg:row-span-2',
    'lg:col-span-3 lg:row-span-2',
    'lg:col-span-1 lg:row-span-1',
    'lg:col-span-2 lg:row-span-1',
    'lg:col-span-3 lg:row-span-1',
    'lg:col-span-3 lg:row-span-1',
    'lg:col-span-3 lg:row-span-1',
];

const spanFor = (pattern: string[], index: number) => pattern[index % pattern.length];

interface AnimeMosaicProps {
    animeList: Anime[];
}

export const AnimeMosaic = ({ animeList }: AnimeMosaicProps) => {
    return (
        <div className="grid grid-flow-row-dense grid-cols-2 auto-rows-[5.5rem] gap-[2px] md:grid-cols-4 md:auto-rows-[6.5rem] lg:grid-cols-6 lg:auto-rows-[7rem]">
            {animeList.map((anime, index) => (
                <AnimeMosaicTile
                    key={anime.mal_id}
                    anime={anime}
                    className={`${spanFor(BASE_PATTERN, index)} ${spanFor(MD_PATTERN, index)} ${spanFor(LG_PATTERN, index)}`}
                />
            ))}
        </div>
    );
};
