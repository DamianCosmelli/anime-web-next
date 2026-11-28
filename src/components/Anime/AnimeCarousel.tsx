'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Anime } from '@/types/anime';
import { AnimePosterTile } from './AnimePosterTile';

// Cada bloque del carrusel muestra una portada a altura completa y, al lado,
// dos apiladas que ocupan ese mismo espacio. Con 3 por bloque y 48 carteles
// salen 16 bloques.
const GROUP_SIZE = 3;

const chunk = (list: Anime[], size: number): Anime[][] => {
    const groups: Anime[][] = [];
    for (let i = 0; i < list.length; i += size) {
        groups.push(list.slice(i, i + size));
    }
    return groups;
};

interface AnimeCarouselProps {
    animeList: Anime[];
}

export const AnimeCarousel = ({ animeList }: AnimeCarouselProps) => {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const [atStart, setAtStart] = useState(true);
    const [atEnd, setAtEnd] = useState(false);

    const updateEdges = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;
        setAtStart(el.scrollLeft <= 4);
        setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateEdges();
        window.addEventListener('resize', updateEdges);
        return () => window.removeEventListener('resize', updateEdges);
    }, [updateEdges, animeList.length]);

    const scrollByPage = (direction: 1 | -1) => {
        const el = scrollerRef.current;
        if (!el) return;
        el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' });
    };

    const groups = chunk(animeList, GROUP_SIZE);

    return (
        <div className="relative">
            <div
                ref={scrollerRef}
                onScroll={updateEdges}
                role="region"
                aria-label="Anime en emisión, carrusel de portadas"
                tabIndex={0}
                className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth scroll-pl-4 px-4 pb-2 sm:scroll-pl-6 sm:px-6 lg:scroll-pl-8 lg:px-8"
            >
                {groups.map((group, groupIndex) => (
                    <div
                        key={groupIndex}
                        className="grid h-[230px] w-[350px] shrink-0 snap-start grid-cols-2 grid-rows-2 gap-2 sm:h-[340px] sm:w-[518px] lg:h-[420px] lg:w-[638px]"
                    >
                        {group.map((anime, index) => (
                            <AnimePosterTile
                                key={anime.mal_id}
                                anime={anime}
                                className={index === 0 ? 'row-span-2' : ''}
                            />
                        ))}
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={() => scrollByPage(-1)}
                aria-label="Ver portadas anteriores"
                disabled={atStart}
                className={`absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-gray-900/85 p-2 text-white shadow-lg backdrop-blur transition-opacity hover:bg-gray-800 md:block ${
                    atStart ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
            >
                <ChevronLeftIcon className="h-6 w-6" />
            </button>

            <button
                type="button"
                onClick={() => scrollByPage(1)}
                aria-label="Ver más portadas"
                disabled={atEnd}
                className={`absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-gray-900/85 p-2 text-white shadow-lg backdrop-blur transition-opacity hover:bg-gray-800 md:block ${
                    atEnd ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
            >
                <ChevronRightIcon className="h-6 w-6" />
            </button>
        </div>
    );
};
