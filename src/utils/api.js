/**
 * api.js - Standalone JioSaavn API client
 * 
 * This directly calls the JioSaavn internal API (jiosaavn.com/api.php)
 * and decrypts audio URLs using DES-ECB, eliminating the need for a backend server.
 */
import CryptoJS from 'crypto-js';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// On native (Android/iOS APK), we call JioSaavn directly — no CORS issues.
// On web (Expo browser dev), we route through your local backend to avoid CORS.
const debuggerHost = Constants.expoConfig?.hostUri;
const localIp = debuggerHost ? debuggerHost.split(':')[0] : '127.0.0.1';
const LOCAL_BACKEND = `http://${localIp}:3000/api`;
const USE_DIRECT = Platform.OS !== 'web'; // true on Android/iOS APK

const JIOSAAVN_API = 'https://www.jiosaavn.com/api.php';

const DES_KEY = '38346591';

// =============================================================
// HELPERS
// =============================================================

/**
 * Decrypts the encrypted JioSaavn media URL using DES-ECB
 */
const decryptMediaUrl = (encryptedUrl) => {
    try {
        const key = CryptoJS.enc.Utf8.parse(DES_KEY);
        const decrypted = CryptoJS.DES.decrypt(
            { ciphertext: CryptoJS.enc.Base64.parse(encryptedUrl) },
            key,
            { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.Pkcs7 }
        );
        return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (e) {
        return null;
    }
};

/**
 * Generates multi-quality download URLs from decrypted base URL
 */
const createDownloadLinks = (encryptedUrl) => {
    if (!encryptedUrl) return [];
    const base = decryptMediaUrl(encryptedUrl);
    if (!base) return [];
    const qualities = [
        { id: '_12', bitrate: '12kbps' },
        { id: '_48', bitrate: '48kbps' },
        { id: '_96', bitrate: '96kbps' },
        { id: '_160', bitrate: '160kbps' },
        { id: '_320', bitrate: '320kbps' },
    ];
    return qualities.map(q => ({
        quality: q.bitrate,
        url: base.replace('_96', q.id),
    }));
};

/**
 * Generates multi-size image URLs
 */
const createImageLinks = (link) => {
    if (!link) return [];
    const qualities = ['50x50', '150x150', '500x500'];
    const qualityRegex = /150x150|50x50/;
    const protocolRegex = /^http:\/\//;
    return qualities.map(q => ({
        quality: q,
        url: link.replace(qualityRegex, q).replace(protocolRegex, 'https://'),
    }));
};

/**
 * Normalizes the raw JioSaavn song object into a clean format
 */
const normalizeSong = (song) => {
    const artists = song.more_info?.artistMap;
    const primaryArtists = artists?.primary_artists?.map(a => a.name).join(', ')
        || song.more_info?.singers
        || song.subtitle
        || '';

    return {
        id: song.id,
        name: song.title,
        type: song.type,
        year: song.year || null,
        duration: song.more_info?.duration ? Number(song.more_info.duration) : null,
        language: song.language,
        url: song.perma_url,
        primaryArtists,
        album: {
            id: song.more_info?.album_id || null,
            name: song.more_info?.album || null,
        },
        image: createImageLinks(song.image),
        downloadUrl: createDownloadLinks(song.more_info?.encrypted_media_url),
    };
};

/**
 * Generic JioSaavn API fetcher — used only for native platforms
 */
const jiosaavnFetch = async (call, extraParams = {}) => {
    const params = new URLSearchParams({
        __call: call,
        _format: 'json',
        _marker: '0',
        api_version: '4',
        ctx: 'web6dot0',
        ...extraParams,
    });

    const res = await fetch(`${JIOSAAVN_API}?${params.toString()}`, {
        headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
    });
    return res.json();
};

/**
 * Local backend fetcher — used for web/browser testing to avoid CORS
 */
const localFetch = async (path) => {
    const res = await fetch(`${LOCAL_BACKEND}${path}`);
    return res.json();
};

// =============================================================
// PUBLIC API FUNCTIONS
// =============================================================

/**
 * Normalizes the raw JioSaavn album object
 */
const normalizeAlbum = (album) => {
    return {
        id: album.id,
        name: album.title || album.name,
        year: album.year,
        type: 'album',
        primaryArtists: album.more_info?.artistMap?.primary_artists?.map(a => a.name).join(', ') || album.music || '',
        image: createImageLinks(album.image),
        url: album.perma_url,
    };
};

/**
 * Search for albums by query
 */
export const searchAlbums = async (query, limit = 20) => {
    try {
        if (!USE_DIRECT) {
            const data = await localFetch(`/search/albums?query=${encodeURIComponent(query)}&limit=${limit}`);
            return data?.data?.results || [];
        }
        const data = await jiosaavnFetch('search.getAlbumResults', {
            q: query,
            p: '1',
            n: String(limit),
        });
        const results = data?.results || [];
        return results.map(normalizeAlbum);
    } catch (error) {
        console.error('Search albums error:', error);
        return [];
    }
};

/**
 * Get album details (full song list)
 */
export const getAlbumDetails = async (id) => {
    try {
        if (!USE_DIRECT) {
            const data = await localFetch(`/albums?id=${id}`);
            return data?.data || null;
        }
        const data = await jiosaavnFetch('content.getAlbumDetails', { albumid: id });
        if (!data) return null;

        const songs = (data.list || []).map(normalizeSong);
        return {
            ...normalizeAlbum(data),
            songs
        };
    } catch (error) {
        console.error('Album details error:', error);
        return null;
    }
};

/**
 * Fetch multiple song categories for the Home screen
 */
export const fetchHomeData = async () => {
    try {
        const songQueries = [
            'trending tamil',
            'tamil love songs',
            'tamil breakup songs',
            'tamil party songs',
            'anirudh ravichander tamil',
            'a r rahman tamil',
        ];

        const albumQueries = [
            'Latest Tamil Albums',
            'A.R. Rahman Hits',
            'Ilaiyaraaja Classics'
        ];

        const [songResults, albumResults] = await Promise.all([
            Promise.all(songQueries.map(q => searchSongs(q, 10))),
            Promise.all(albumQueries.map(q => searchAlbums(q, 10)))
        ]);

        const [trending, love, breakup, party, anirudh, arr] = songResults;
        const [latestAlbums, arrAlbums, raajaAlbums] = albumResults;

        return {
            data: {
                trending: { title: 'Trending Songs', songs: trending },
                love: { title: 'Lyrical Love', songs: love },
                breakup: { title: 'Breakup Hits', songs: breakup },
                party: { title: 'Party Mix', songs: party },
                anirudh: { title: 'Anirudh Magic', songs: anirudh },
                arr: { title: 'A.R. Rahman Classics', songs: arr },
                // Albums
                latestAlbums: { title: 'New Releases', albums: latestAlbums },
                arrAlbums: { title: 'Masterpieces by ARR', albums: arrAlbums },
                raajaAlbums: { title: 'Eternal Raaja', albums: raajaAlbums },
            },
        };
    } catch (error) {
        console.error('Home data error:', error);
        return null;
    }
};
