import AsyncStorage from '@react-native-async-storage/async-storage';

const PLAYLISTS_KEY = '@my_playlists';

export const getPlaylists = async () => {
    try {
        const data = await AsyncStorage.getItem(PLAYLISTS_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Error getting playlists:", error);
        return [];
    }
};

export const createPlaylist = async (name) => {
    try {
        const playlists = await getPlaylists();
        const newPlaylist = {
            id: Date.now().toString(),
            name,
            songs: []
        };
        playlists.push(newPlaylist);
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
        return newPlaylist;
    } catch (error) {
        console.error("Error creating playlist:", error);
        return null;
    }
};

export const addSongToPlaylist = async (playlistId, song) => {
    try {
        const playlists = await getPlaylists();
        const playlistIndex = playlists.findIndex(p => p.id === playlistId);
        if (playlistIndex === -1) return false;

        // Check if song already in playlist
        if (!playlists[playlistIndex].songs.find(s => s.id === song.id)) {
            playlists[playlistIndex].songs.push(song);
            await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
        }
        return true;
    } catch (error) {
        console.error("Error adding song:", error);
        return false;
    }
};

export const removeSongFromPlaylist = async (playlistId, songId) => {
    try {
        const playlists = await getPlaylists();
        const playlistIndex = playlists.findIndex(p => p.id === playlistId);
        if (playlistIndex === -1) return false;

        playlists[playlistIndex].songs = playlists[playlistIndex].songs.filter(s => s.id !== songId);
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
        return true;
    } catch (error) {
        console.error("Error removing song:", error);
        return false;
    }
};

export const deletePlaylist = async (playlistId) => {
    try {
        const playlists = await getPlaylists();
        const newPlaylists = playlists.filter(p => p.id !== playlistId);
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(newPlaylists));
        return true;
    } catch (error) {
        console.error("Error deleting playlist:", error);
        return false;
    }
};
