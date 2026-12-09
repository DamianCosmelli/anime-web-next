'use client';

import { useState, useEffect } from 'react';
import { animeTv } from '@/services/anilistService';
import { Anime } from '@/types/anime';
import { AnimeCarousel } from '@/components/Anime/AnimeCarousel';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingPuff } from '@/components/common/LoadingPuff';
import { isExcludedTitle } from '@/utils/titleFilters';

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
        <div className="mx-auto my-auto max-w-7xl py-2">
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
