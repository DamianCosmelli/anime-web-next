'use client';

import { useState, useEffect } from 'react';
import { animeTv } from '@/services/anilistService';
import { Anime } from '@/types/anime';
import { AnimeCarousel } from '@/components/Anime/AnimeCarousel';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingPuff } from '@/components/common/LoadingPuff';
import { isExcludedTitle } from '@/utils/titleFilters';
import { TvIcon } from '@heroicons/react/24/outline';

// 48 carteles = las dos primeras páginas de AniList (24 + 24).
const CAROUSEL_SIZE = 48;
// Se piden 50 por página (máximo de AniList) para que, tras excluir los títulos
// de larga duración, sigan quedando 48 carteles (16 bloques de 3).
const FETCH_SIZE = 50;

export default function AnimeOnTv() {
    const [animeList, setAnimeList] = useState<Anime[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const getAnime = async () => {
            setLoading(true);
            setError(null);
            try {
                const [pageOne, pageTwo] = await Promise.all([
                    animeTv(1, FETCH_SIZE),
                    animeTv(2, FETCH_SIZE),
                ]);
                const topRated = [...pageOne.data, ...pageTwo.data]
                    .filter((anime) => !isExcludedTitle(anime))
                    .slice(0, CAROUSEL_SIZE);
                setAnimeList(topRated);
            } catch (err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };
        getAnime();
    }, []);

    if (loading) return <LoadingPuff />;
    if (error) return <ErrorMessage error={error} />;

    return (
        <div>
            {/* Header compacto: el mosaico ocupa el resto del ancho */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                    Inicio
                </p>
                <div className="flex items-center gap-3 mb-1">
                    <div className="p-2 bg-emerald-500/20 rounded-lg">
                        <TvIcon className="w-6 h-6 text-emerald-400" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">
                        Anime en Emisión
                    </h1>
                </div>
                <p className="text-gray-400">Carrusel de los 48 mejor valorados</p>
            </div>

            {animeList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-4">
                    <div className="text-6xl mb-4">📭</div>
                    <p className="text-gray-400 text-lg text-center">
                        No hay resultados disponibles.
                    </p>
                </div>
            ) : (
                <AnimeCarousel animeList={animeList} />
            )}
        </div>
    );
}
