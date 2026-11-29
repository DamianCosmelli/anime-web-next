'use client';

import { useState, useEffect } from 'react';
import { animeSeason } from '@/services/anilistService';
import { Anime } from '@/types/anime';
import { AnimeResponse } from '@/types/animeResponse';
import { PaginationComp } from '@/components/common/Pagination';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { AnimeGrid } from '@/components/Anime/AnimeGrid';
import { AnimeSelectSeason, SeasonSelection } from '@/components/Anime/Titulos/AnimeSelectSeason';
import { LoadingPuff } from '@/components/common/LoadingPuff';
import { getSeasonName } from '@/utils/seasonConverts';
import { CalendarDaysIcon } from '@heroicons/react/24/outline';

const CURRENT_YEAR = new Date().getFullYear();
// Rango visible del selector: año vigente − 4 … año vigente + 1.
const YEARS = Array.from({ length: 6 }, (_, index) => CURRENT_YEAR - 4 + index);

function currentSeason(): string {
    const month = new Date().getMonth();
    if (month <= 2) return 'winter';
    if (month <= 5) return 'spring';
    if (month <= 8) return 'summer';
    return 'fall';
}

export default function AnimeSeasonPage() {
    const [seleccion, setSelection] = useState<SeasonSelection>({
        season: currentSeason(),
        seasonYear: CURRENT_YEAR.toString(),
    });

    const [animeSeasonList, setAnimeSeasonList] = useState<Anime[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [animePagination, setAnimePagination] = useState<{
        last_visible_page: number | null;
        has_next_page: boolean;
    } | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [hasNextPage, setHasNextPage] = useState<boolean | undefined>(undefined);

    useEffect(() => {
        // Descarta la respuesta de una selección anterior si el usuario cambia
        // de temporada o año antes de que llegue.
        let cancelled = false;

        const getAnimeSeason = async () => {
            setLoading(true);
            setError(null);
            try {
                const data: AnimeResponse = await animeSeason(seleccion.season, seleccion.seasonYear, currentPage);
                if (cancelled) return;
                setAnimeSeasonList(data.data ?? []);
                setAnimePagination(data.pagination);
                setHasNextPage(data.pagination?.has_next_page);
            } catch (err) {
                if (!cancelled) setError((err as Error).message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        getAnimeSeason();

        return () => {
            cancelled = true;
        };
    }, [seleccion.season, seleccion.seasonYear, currentPage]);

    const titulo = `Anime de la Temporada ${getSeasonName(seleccion.season)} del ${seleccion.seasonYear}`;

    // Cada selección se aplica al instante y vuelve a la primera página.
    const handleSelection = (next: SeasonSelection) => {
        setSelection(next);
        setCurrentPage(1);
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                        <CalendarDaysIcon className="w-6 h-6 text-purple-400" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">
                        Temporadas
                    </h1>
                </div>
                <p className="text-gray-400">Explora los anime por temporada</p>
            </div>

            {/* Selector: siempre visible, la búsqueda se aplica al instante */}
            <div className="px-4 sm:px-6 lg:px-8 pb-6">
                <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
                    <h2 className="text-lg font-semibold text-white mb-4">Seleccionar Temporada</h2>
                    <AnimeSelectSeason
                        season={seleccion.season}
                        seasonYear={seleccion.seasonYear}
                        years={YEARS}
                        onChange={handleSelection}
                    />
                </div>
            </div>

            {/* Título del resultado */}
            <div className="px-4 sm:px-6 lg:px-8 pb-4">
                <h2 className="text-xl font-bold text-white">{titulo}</h2>
            </div>

            {loading ? (
                <LoadingPuff />
            ) : error ? (
                <ErrorMessage message={error} />
            ) : (
                <>
                    {animePagination && animeSeasonList.length > 0 && (
                        <div className="px-4 sm:px-6 lg:px-8 pb-4">
                            <PaginationComp
                                currentPage={currentPage}
                                lastPage={animePagination.last_visible_page}
                                setCurrentPage={setCurrentPage}
                                hasNextPage={hasNextPage}
                                setHasNextPage={setHasNextPage}
                            />
                        </div>
                    )}

                    {animeSeasonList.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 px-4">
                            <div className="text-6xl mb-4">📭</div>
                            <p className="text-gray-400 text-lg text-center">
                                La API no devolvió resultados para {titulo}. Prueba con otra temporada.
                            </p>
                        </div>
                    ) : (
                        <AnimeGrid animeList={animeSeasonList} />
                    )}
                </>
            )}
        </div>
    );
}
