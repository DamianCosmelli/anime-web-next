'use client';

import { useState } from 'react';
import { Anime } from '@/types/anime';
import { Modal } from '../common/Modal';
import { AnimeInfoExt } from './AnimeInfoExt';

interface AnimeTopCardProps {
    anime: Anime;
    /** Tarjeta más cercana al centro del viewport: se agranda y se resalta. */
    isActive?: boolean;
}

const medalClass = (rank: number): string => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-300';
    if (rank === 3) return 'text-amber-600';
    return 'text-gray-500';
};

export const AnimeTopCard = ({ anime, isActive = false }: AnimeTopCardProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <div
                className={`relative flex w-[180px] shrink-0 snap-center flex-col items-center transition-transform duration-300 will-change-transform ${
                    isActive ? 'z-10 scale-[1.2]' : 'scale-100'
                }`}
            >
                {/* Puesto centrado sobre la portada. */}
                <span
                    className={`mb-1 text-3xl font-bold leading-9 tabular-nums ${medalClass(anime.rank)}`}
                    aria-hidden="true"
                >
                    {anime.rank}
                </span>

                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    aria-label={`Puesto ${anime.rank}: ${anime.title} — ${anime.score} — ${anime.year}`}
                    style={{ backgroundColor: anime.image_color ?? '#111827' }}
                    className={`group relative block w-full overflow-hidden rounded-xl text-left transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                        isActive ? 'shadow-2xl shadow-emerald-500/40 ring-2 ring-emerald-400' : ''
                    }`}
                >
                    {/* 460:651 es la proporción exacta de coverImage.extraLarge:
                        la portada no se recorta ni se escala hacia arriba. */}
                    <span className="relative block aspect-[460/651] w-full">
                        <img
                            src={anime.images.jpg.large_image_url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover object-[50%_22%] transition-transform duration-300 group-hover:scale-105"
                        />
                    </span>
                </button>

                <div className="mt-2 h-[3.5rem] w-full text-center">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                        {anime.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                        <span className="font-medium text-yellow-400">★ {anime.score}</span>
                        {anime.year > 0 && <span> · {anime.year}</span>}
                    </p>
                </div>
            </div>

            {isModalOpen && (
                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                    <AnimeInfoExt anime={anime} />
                </Modal>
            )}
        </>
    );
};
