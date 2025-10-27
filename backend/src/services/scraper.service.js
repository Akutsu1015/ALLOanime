import axios from 'axios';

class ScraperService {
  constructor() {
    this.tmdbApiKey = process.env.TMDB_API_KEY;
    this.tmdbBaseUrl = 'https://api.themoviedb.org/3';
    this.anilistUrl = 'https://graphql.anilist.co';
  }

  /**
   * Rechercher sur TMDB
   */
  async searchTMDB(query, type = 'tv') {
    if (!this.tmdbApiKey) {
      console.warn('TMDB API key non configurée');
      return null;
    }

    try {
      const response = await axios.get(`${this.tmdbBaseUrl}/search/${type}`, {
        params: {
          api_key: this.tmdbApiKey,
          query: query,
          language: 'fr-FR'
        }
      });

      return response.data.results[0] || null;
    } catch (error) {
      console.error('Erreur TMDB search:', error.message);
      return null;
    }
  }

  /**
   * Obtenir les détails TMDB
   */
  async getTMDBDetails(tmdbId, type = 'tv') {
    if (!this.tmdbApiKey) return null;

    try {
      const response = await axios.get(`${this.tmdbBaseUrl}/${type}/${tmdbId}`, {
        params: {
          api_key: this.tmdbApiKey,
          language: 'fr-FR',
          append_to_response: 'credits,videos,images'
        }
      });

      const data = response.data;

      return {
        title: data.name || data.title,
        originalTitle: data.original_name || data.original_title,
        description: data.overview,
        year: new Date(data.first_air_date || data.release_date).getFullYear(),
        rating: data.vote_average / 2, // Convertir sur 5
        genres: data.genres.map(g => g.name),
        episodes: data.number_of_episodes || 1,
        status: this.mapTMDBStatus(data.status),
        image: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : null,
        banner: data.backdrop_path ? `https://image.tmdb.org/t/p/original${data.backdrop_path}` : null
      };
    } catch (error) {
      console.error('Erreur TMDB details:', error.message);
      return null;
    }
  }

  /**
   * Rechercher sur AniList
   */
  async searchAniList(query) {
    const graphqlQuery = `
      query ($search: String) {
        Media(search: $search, type: ANIME) {
          id
          title {
            romaji
            english
            native
          }
          description
          startDate {
            year
          }
          episodes
          averageScore
          status
          genres
          coverImage {
            large
            extraLarge
          }
          bannerImage
        }
      }
    `;

    try {
      const response = await axios.post(this.anilistUrl, {
        query: graphqlQuery,
        variables: { search: query }
      });

      const data = response.data.data.Media;
      if (!data) return null;

      return {
        id: data.id,
        title: data.title.romaji,
        titleEnglish: data.title.english,
        titleNative: data.title.native,
        description: data.description?.replace(/<[^>]*>/g, '') || '', // Enlever HTML
        year: data.startDate?.year,
        episodes: data.episodes || 1,
        rating: data.averageScore ? data.averageScore / 20 : 0, // Convertir sur 5
        genres: data.genres || [],
        status: this.mapAniListStatus(data.status),
        image: data.coverImage?.extraLarge || data.coverImage?.large,
        banner: data.bannerImage
      };
    } catch (error) {
      console.error('Erreur AniList search:', error.message);
      return null;
    }
  }

  /**
   * Scraper intelligent - essaie plusieurs sources
   */
  async smartScrape(title, options = {}) {
    console.log(`🔍 Scraping métadonnées pour: ${title}`);

    let result = null;

    // Essayer AniList en premier pour les animés
    if (!options.skipAniList) {
      result = await this.searchAniList(title);
      if (result) {
        console.log('✅ Métadonnées trouvées sur AniList');
        return { source: 'anilist', data: result };
      }
    }

    // Essayer TMDB
    if (!options.skipTMDB && this.tmdbApiKey) {
      const tmdbResult = await this.searchTMDB(title);
      if (tmdbResult) {
        const details = await this.getTMDBDetails(tmdbResult.id);
        if (details) {
          console.log('✅ Métadonnées trouvées sur TMDB');
          return { source: 'tmdb', data: details };
        }
      }
    }

    console.log('⚠️ Aucune métadonnée trouvée');
    return null;
  }

  /**
   * Extraire le titre depuis un nom de fichier
   */
  extractTitleFromFilename(filename) {
    // Enlever l'extension
    let title = filename.replace(/\.[^/.]+$/, '');
    
    // Enlever les patterns communs
    title = title.replace(/[\[\(].*?[\]\)]/g, ''); // [1080p], (2023), etc.
    title = title.replace(/\d{3,4}p/gi, ''); // 1080p, 720p, etc.
    title = title.replace(/\b(VOSTFR|VF|VO|MULTI|FRENCH|ENGLISH)\b/gi, '');
    title = title.replace(/\bS\d{2}E\d{2}\b/gi, ''); // S01E01
    title = title.replace(/\bEp?\d+\b/gi, ''); // Ep1, E01
    
    // Remplacer les séparateurs par des espaces
    title = title.replace(/[._-]/g, ' ');
    
    // Nettoyer les espaces multiples
    title = title.replace(/\s+/g, ' ').trim();
    
    return title;
  }

  /**
   * Détecter le numéro d'épisode depuis le nom de fichier
   */
  extractEpisodeNumber(filename) {
    // Patterns communs: E01, Ep1, Episode 1, 01, etc.
    const patterns = [
      /[Ee]p?(\d+)/,
      /Episode\s*(\d+)/i,
      /\b(\d{2})\b/,
      /S\d{2}E(\d{2})/i
    ];

    for (const pattern of patterns) {
      const match = filename.match(pattern);
      if (match) {
        return parseInt(match[1], 10);
      }
    }

    return 1; // Par défaut
  }

  /**
   * Mapper le statut TMDB
   */
  mapTMDBStatus(status) {
    const statusMap = {
      'Returning Series': 'ongoing',
      'Ended': 'completed',
      'In Production': 'ongoing',
      'Planned': 'upcoming',
      'Canceled': 'completed'
    };
    return statusMap[status] || 'ongoing';
  }

  /**
   * Mapper le statut AniList
   */
  mapAniListStatus(status) {
    const statusMap = {
      'FINISHED': 'completed',
      'RELEASING': 'ongoing',
      'NOT_YET_RELEASED': 'upcoming',
      'CANCELLED': 'completed'
    };
    return statusMap[status] || 'ongoing';
  }

  /**
   * Mapper les genres vers nos catégories
   */
  mapGenresToCategories(genres) {
    const genreMap = {
      'Action': 'Action',
      'Adventure': 'Aventure',
      'Comedy': 'Comédie',
      'Drama': 'Drame',
      'Fantasy': 'Fantasy',
      'Romance': 'Romance',
      'Sci-Fi': 'Science-Fiction',
      'Science Fiction': 'Science-Fiction',
      'Thriller': 'Thriller',
      'Horror': 'Horreur',
      'Mystery': 'Mystère',
      'Slice of Life': 'Slice of Life',
      'Sports': 'Sport',
      'Supernatural': 'Surnaturel',
      'Mecha': 'Mecha'
    };

    return genres.map(g => genreMap[g] || g).filter(Boolean);
  }
}

export default new ScraperService();
