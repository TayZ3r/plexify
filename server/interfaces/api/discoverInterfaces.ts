export interface GenreSliderItem {
  id: number;
  name: string;
  backdrops: string[];
}

export interface WatchlistItem {
  ratingKey: string;
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  title: string;
}

export interface WatchlistResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: WatchlistItem[];
}

export interface SpotlightItem {
  id: number;
  mediaType: 'movie' | 'tv';
  title: string;
  year?: string;
  genres: string[];
  posterPath?: string;
  backdropPath?: string;
  voteAverage: number;
  voteCount: number;
  trending: boolean;
}

export interface SpotlightResponse {
  results: SpotlightItem[];
}
