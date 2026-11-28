'use client';

import { useState } from 'react';
import { Anime } from '@/types/anime';
import { Modal } from '../common/Modal';
import { AnimeInfoExt } from './AnimeInfoExt';

interface AnimePosterTileProps {
    anime: Anime;
    className?: string;
}

export const AnimePosterTile = ({ anime, className = '' }: AnimePosterTileProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label={`Ver detalles de ${anime.title}`}
                style={{ backgroundColor: anime.image_color ?? '#111827' }}
                className={`group relative min-h-0 min-w-0 overflow-hidden rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 ${className}`}
            >
                <img
                    src={anime.images.jpg.large_image_url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    // Las portadas son verticales (2:3) y las celdas apaisadas
                    // recortan: anclar arriba muestra la cara en lugar del torso.
                    className="absolute inset-0 h-full w-full object-cover object-[50%_22%] transition-transform duration-300 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                    <span className="block truncate text-xs font-semibold text-white">
                        {anime.title}
                    </span>
                    {anime.score > 0 && (
                        <span className="block text-[11px] font-medium text-yellow-400">
                            ★ {anime.score}
                        </span>
                    )}
                </span>
            </button>

            {isModalOpen && (
                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                    <AnimeInfoExt anime={anime} />
                </Modal>
            )}
        </>
    );
};
