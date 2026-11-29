export interface Anime {
    mal_id: number;
    url: string;
    images: {
        jpg: {
            image_url: string;
            small_image_url: string;
            large_image_url: string;
        };
    };
    trailer: {
        youtube_id: string | null;
        url: string;
        embed_url?: string;
        images?: {
            image_url?: string;
        };
    };
    title: string;
    title_english: string;
    title_japanese: string;
    /** Color dominante de la portada (AniList); placeholder mientras carga. */
    image_color?: string;
    episodes: number;
    duration: string;
    type: string;
    source: string;
    demographics: {
        name: string;
    };
    status: string;
    airing?: boolean;
    broadcast?: {
        string?: string;
    };
    aired: {
        string: string;
    };
    rating: number;
    score: number;
    rank: number;
    synopsis: string;
    season: string;
    year: number;
}

export interface Season {
    year: number;
    seasons: string[];
}
