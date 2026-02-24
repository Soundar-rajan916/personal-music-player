import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSongDetails } from './api';

const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loadingAudio, setLoadingAudio] = useState(false);
    const [isRepeating, setIsRepeating] = useState(false);

    // Queue state
    const [queue, setQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);

    // Progress
    const [position, setPosition] = useState(0);
    const [duration, setDuration] = useState(0);

    const soundRef = useRef(null);

    // Clean up sound on unmount
    useEffect(() => {
        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
            }
        };
    }, []);

    const addToHistory = async (track) => {
        try {
            const data = await AsyncStorage.getItem('@play_history');
            let history = data ? JSON.parse(data) : [];
            history = history.filter(item => item.id !== track.id);
            history.unshift(track);
            if (history.length > 50) history.pop();
            await AsyncStorage.setItem('@play_history', JSON.stringify(history));
        } catch (e) {
            console.error(e);
        }
    }

    const playSongInternal = async (songOrId) => {
        try {
            setLoadingAudio(true);
            let track = songOrId;
            if (typeof songOrId === 'string' || !songOrId.downloadUrl) {
                const id = typeof songOrId === 'string' ? songOrId : songOrId.id;
                track = await getSongDetails(id);
            }

            if (!track?.downloadUrl) {
                console.error("No stream URL available");
                setLoadingAudio(false);
                return;
            }

            const streamUrl = track.downloadUrl.find(u => u.quality === '320kbps')?.url || track.downloadUrl[0]?.url;

            setCurrentTrack(track);
            setPosition(0);
            setDuration(0);
            addToHistory(track);

            if (soundRef.current) {
                await soundRef.current.unloadAsync();
                soundRef.current = null;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: true,
                staysActiveInBackground: true,
                shouldDuckAndroid: true,
            });

            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: streamUrl },
                { shouldPlay: true, progressUpdateIntervalMillis: 1000 }
            );

            soundRef.current = newSound;
            setIsPlaying(true);

        } catch (error) {
            console.error("Playback error:", error);
        } finally {
            setLoadingAudio(false);
        }
    };

    // Auto-play next when song finishes
    useEffect(() => {
        if (soundRef.current) {
            soundRef.current.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded) {
                    setPosition(status.positionMillis || 0);
                    setDuration(status.durationMillis || 0);

                    if (status.didJustFinish) {
                        setIsPlaying(false);

                        // Handle Repeat Mode
                        if (isRepeating) {
                            soundRef.current.replayAsync().then(() => setIsPlaying(true));
                            setPosition(0);
                            return;
                        }

                        // Normal Queue Progression
                        if (queue.length > 0 && currentIndex < queue.length - 1) {
                            setCurrentIndex(prev => {
                                const nextIdx = prev + 1;
                                playSongInternal(queue[nextIdx]);
                                return nextIdx;
                            });
                        } else if (queue.length === 0 || currentIndex >= queue.length - 1) {
                            setCurrentTrack(prev => ({ ...prev }));
                            setPosition(0);
                        }
                    }
                }
            });
        }
    }, [queue, currentIndex, isPlaying, isRepeating]);

    const playPlaylist = async (songs, startIndex = 0) => {
        if (!songs || songs.length === 0) return;
        setQueue(songs);
        setCurrentIndex(startIndex);
        await playSongInternal(songs[startIndex]);
    };

    const playSong = async (songOrId) => {
        setQueue([]);
        setCurrentIndex(-1);
        await playSongInternal(songOrId);
    };

    const playNext = async () => {
        if (queue.length > 0 && currentIndex < queue.length - 1) {
            const nextIdx = currentIndex + 1;
            setCurrentIndex(nextIdx);
            await playSongInternal(queue[nextIdx]);
        }
    };

    const playPrevious = async () => {
        if (queue.length > 0 && currentIndex > 0) {
            const prevIdx = currentIndex - 1;
            setCurrentIndex(prevIdx);
            await playSongInternal(queue[prevIdx]);
        }
    };

    const jumpTo = async (index) => {
        if (queue.length > 0 && index >= 0 && index < queue.length) {
            setCurrentIndex(index);
            await playSongInternal(queue[index]);
        }
    };

    const togglePlayPause = async () => {
        if (!soundRef.current) return;
        if (isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
        } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);
        }
    };

    const toggleRepeat = () => {
        setIsRepeating(!isRepeating);
    };

    const seekTo = async (millis) => {
        if (soundRef.current) {
            await soundRef.current.setPositionAsync(millis);
            setPosition(millis);
        }
    };

    return (
        <PlayerContext.Provider value={{
            currentTrack,
            isPlaying,
            loadingAudio,
            queue,
            currentIndex,
            position,
            duration,
            isRepeating,
            playSong,
            playPlaylist,
            playNext,
            playPrevious,
            jumpTo,
            togglePlayPause,
            toggleRepeat,
            seekTo
        }}>
            {children}
        </PlayerContext.Provider>
    );
};

export const usePlayer = () => useContext(PlayerContext);
