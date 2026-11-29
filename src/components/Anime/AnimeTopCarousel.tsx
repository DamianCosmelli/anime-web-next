'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Anime } from '@/types/anime';
import { AnimeTopCard } from './AnimeTopCard';

// Ancho de tarjeta fijo: el carrusel infinito necesita un paso constante para
// recentrar sin saltos. `gap-4` del contenedor debe coincidir con GAP.
const CARD_WIDTH = 180;
const GAP = 16;
const STEP = CARD_WIDTH + GAP;
// Tres copias de la lista: el usuario siempre tiene contenido a ambos lados.
const COPIES = 3;
// Cada flecha avanza exactamente un puesto.
const ARROW_STEP = STEP;
// Margen para recentrar: fuera de [0,5·copyWidth, 1,5·copyWidth] se salta una
// copia completa. Como el contenido es idéntico, el salto es invisible.
const RECENTER_DELAY_MS = 140;

interface AnimeTopCarouselProps {
    animeList: Anime[];
}

export const AnimeTopCarousel = ({ animeList }: AnimeTopCarouselProps) => {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const endTimerRef = useRef<number | null>(null);
    const copyWidth = animeList.length * STEP;
    const totalNodes = animeList.length * COPIES;
    // Nodo (0..totalNodes-1) más cercano al centro del viewport: es la tarjeta
    // resaltada. Se guarda por nodo, no por anime, para que el salto de
    // recentrado no cambie cuál está activa.
    const [activeNode, setActiveNode] = useState(-1);

    const updateActive = useCallback(() => {
        const el = scrollerRef.current;
        if (!el || copyWidth === 0) return;
        const center = el.scrollLeft + el.clientWidth / 2;
        const index = Math.round((center - CARD_WIDTH / 2) / STEP);
        setActiveNode(Math.min(Math.max(index, 0), totalNodes - 1));
    }, [copyWidth, totalNodes]);

    const recenter = useCallback(() => {
        const el = scrollerRef.current;
        if (!el || copyWidth === 0) return;
        if (el.scrollLeft < copyWidth * 0.5) {
            el.scrollLeft += copyWidth;
        } else if (el.scrollLeft > copyWidth * 1.5) {
            el.scrollLeft -= copyWidth;
        }
        // Alinea con el centro de una tarjeta: cualquier posición intermedia
        // vuelve a un punto de snap y el resaltado queda siempre exacto.
        const base = copyWidth + CARD_WIDTH / 2 - el.clientWidth / 2;
        el.scrollLeft = base + Math.round((el.scrollLeft - base) / STEP) * STEP;
        updateActive();
    }, [copyWidth, updateActive]);

    // Centra el puesto 1 antes del primer pintado. El carrusel solo se monta
    // cuando la consulta ya resolvió, así que nunca se renderiza en el servidor.
    useLayoutEffect(() => {
        const el = scrollerRef.current;
        if (!el || copyWidth === 0) return;
        el.scrollLeft = copyWidth + CARD_WIDTH / 2 - el.clientWidth / 2;
        updateActive();
    }, [copyWidth, updateActive]);

    useEffect(() => {
        window.addEventListener('resize', updateActive);
        return () => {
            window.removeEventListener('resize', updateActive);
            if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
        };
    }, [updateActive]);

    // Recentra cuando el desplazamiento se detiene, nunca a mitad de animación.
    const handleScroll = () => {
        updateActive();
        if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
        endTimerRef.current = window.setTimeout(recenter, RECENTER_DELAY_MS);
    };

    const scrollByCards = (direction: 1 | -1) => {
        const el = scrollerRef.current;
        if (!el) return;
        // Si el salto dejaría la copia central, se compensa antes de animar
        // para que la animación suave llegue completa.
        const target = el.scrollLeft + direction * ARROW_STEP;
        if (target < copyWidth * 0.5) {
            el.scrollLeft += copyWidth;
        } else if (target > copyWidth * 1.5) {
            el.scrollLeft -= copyWidth;
        }
        el.scrollBy({ left: direction * ARROW_STEP, behavior: 'smooth' });
    };

    return (
        <div className="relative px-4 sm:px-6 lg:px-8">
            <div
                ref={scrollerRef}
                onScroll={handleScroll}
                role="region"
                aria-label="Top 10 de anime, carrusel continuo"
                tabIndex={0}
                className="no-scrollbar flex snap-x snap-mandatory items-start gap-4 overflow-x-auto overscroll-x-contain px-0 py-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
                {Array.from({ length: COPIES }, (_, copy) =>
                    animeList.map((anime, index) => {
                        const node = copy * animeList.length + index;
                        return (
                            <AnimeTopCard
                                key={`${copy}-${anime.mal_id}`}
                                anime={anime}
                                isActive={node === activeNode}
                            />
                        );
                    })
                )}
            </div>

            <button
                type="button"
                onClick={() => scrollByCards(-1)}
                aria-label="Ver puestos anteriores"
                className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-gray-900/85 p-2 text-white shadow-lg backdrop-blur transition-colors hover:bg-gray-800 md:block"
            >
                <ChevronLeftIcon className="h-6 w-6" />
            </button>

            <button
                type="button"
                onClick={() => scrollByCards(1)}
                aria-label="Ver más puestos"
                className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-gray-900/85 p-2 text-white shadow-lg backdrop-blur transition-colors hover:bg-gray-800 md:block"
            >
                <ChevronRightIcon className="h-6 w-6" />
            </button>
        </div>
    );
};
