'use client';

import { useState, useEffect } from 'react';
import { animeTop } from '@/services/anilistService';
import { Anime } from '@/types/anime';
import { AnimeResponse } from '@/types/animeResponse';
import { AnimeTopCarousel } from '@/components/Anime/AnimeTopCarousel';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingPuff } from '@/components/common/LoadingPuff';
import { TrophyIcon } from '@heroicons/react/24/outline';

const TOP_LIMIT = 10;

export default function AnimeTopPage() {
    const [animeListTop, setAnimeListTop] = useState<Anime[] | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const getAnimeTop = async () => {
            try {
                const data: AnimeResponse = await animeTop();
                // `animeTop` ya devuelve el orden y el puesto calculado:
                // no se deduplica por rank (repetiría puestos y colapsaría la lista).
                setAnimeListTop((data.data ?? []).slice(0, TOP_LIMIT));
            } catch (err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };
        getAnimeTop();
    }, []);

    if (loading) return <LoadingPuff />;
    if (error) return <ErrorMessage message={error} />;

    if (!animeListTop || animeListTop.length === 0) {
        return <ErrorMessage message="No se encontraron resultados en la consulta." />;
    }

    return (
       <div className="mx-auto my-auto max-w-7xl py-2">
            {/* Header */}
             <div className="px-4 py-2 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-yellow-500/20 rounded-lg">
                        <TrophyIcon className="w-6 h-6 text-yellow-400" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">
                        Top Anime
                    </h1>
                </div>
                <p className="text-gray-400">Los 10 anime mejor valorados de todos los tiempos</p>
            </div>

            {/* Carrusel */}
            <AnimeTopCarousel animeList={animeListTop} />
        </div>
    );
}
