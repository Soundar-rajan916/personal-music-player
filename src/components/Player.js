import React, { useState, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Modal, Dimensions, ScrollView } from 'react-native';
import { Play, Pause, SkipForward, SkipBack, Plus, ChevronDown, ListMusic, Shuffle, Repeat, Star } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayer } from '../utils/PlayerContext';
import AddToPlaylistModal from './AddToPlaylistModal';

const { width } = Dimensions.get('window');

// Helper to format ms to mm:ss
const formatTime = (millis) => {
    if (!millis) return '00:00';
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export default function Player() {
    const {
        currentTrack, isPlaying, loadingAudio,
        togglePlayPause, playNext, playPrevious, jumpTo, queue, currentIndex,
        position, duration, seekTo, isRepeating, toggleRepeat
    } = usePlayer();
    const insets = useSafeAreaInsets();

    const [showPlaylistModal, setShowPlaylistModal] = useState(false);

    const [showQueueModal, setShowQueueModal] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);

    if (!currentTrack) return null;

    const imageUrl = currentTrack.image && (currentTrack.image[2]?.url || currentTrack.image[1]?.url || currentTrack.image[0]?.url);
    const hasNext = queue.length > 0 && currentIndex < queue.length - 1;
    const hasPrev = queue.length > 0 && currentIndex > 0;

    return (
        <>
            {/* Sticky Bottom Player */}
            {!isFullScreen && (
                <TouchableOpacity onPress={() => setIsFullScreen(true)} activeOpacity={0.9} style={[styles.container, { bottom: insets.bottom + 105 }]}>
                    <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />
                    <Image source={{ uri: imageUrl || 'https://via.placeholder.com/50' }} style={styles.cover} />
                    <View style={styles.info}>
                        <Text style={styles.title} numberOfLines={1}>{currentTrack.name}</Text>
                        <Text style={styles.artist} numberOfLines={1}>{currentTrack.primaryArtists}</Text>
                    </View>

                    <View style={styles.controls}>
                        <TouchableOpacity onPress={togglePlayPause} style={styles.playBtn} disabled={loadingAudio}>
                            {loadingAudio ? (
                                <ActivityIndicator color="#18181B" size="small" />
                            ) : isPlaying ? (
                                <Pause color="#18181B" size={28} fill="#18181B" />
                            ) : (
                                <Play color="#18181B" size={28} fill="#18181B" />
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity onPress={playNext} style={styles.iconBtn} disabled={!hasNext}>
                            <SkipForward color={hasNext ? "#18181B" : "#A1A1AA"} size={26} fill={hasNext ? "#18181B" : "transparent"} />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            )}

            {/* Full Screen Modal */}
            <Modal visible={isFullScreen} animationType="slide" transparent={true} onRequestClose={() => setIsFullScreen(false)}>
                <BlurView intensity={90} tint="dark" style={styles.fullScreenContainer}>

                    {/* Top Bar - sticky */}
                    <View style={styles.fsTopBar}>
                        <TouchableOpacity onPress={() => setIsFullScreen(false)} style={styles.fsIconBtn}>
                            <ChevronDown color="#FAFAF9" size={32} />
                        </TouchableOpacity>
                        <View style={styles.fsTopRight} />
                    </View>

                    <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                        {/* Album Art */}
                        <View style={styles.fsArtContainer}>
                            <Image source={{ uri: imageUrl || 'https://via.placeholder.com/300' }} style={styles.fsArt} />
                        </View>

                        {/* Info */}
                        <View style={styles.fsInfoContainer}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fsTitle} numberOfLines={2}>{currentTrack.name}</Text>
                                <Text style={styles.fsArtist} numberOfLines={1}>{currentTrack.primaryArtists}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <TouchableOpacity onPress={() => setShowPlaylistModal(true)} style={styles.fsAddBtn}>
                                    <Star color="#F43F5E" size={28} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Progress Bar */}
                        <View style={styles.progressContainer}>
                            <Slider
                                style={styles.slider}
                                minimumValue={0}
                                maximumValue={duration || 1}
                                value={position || 0}
                                minimumTrackTintColor="#F43F5E"
                                maximumTrackTintColor="rgba(255, 255, 255, 0.2)"
                                thumbTintColor="#F43F5E"
                                onSlidingComplete={seekTo}
                            />
                            <View style={styles.timeRow}>
                                <Text style={styles.timeText}>{formatTime(position)}</Text>
                                <Text style={styles.timeText}>{formatTime(duration)}</Text>
                            </View>
                        </View>

                        {/* Main Controls */}
                        <View style={styles.fsControls}>
                            <TouchableOpacity style={styles.fsIconBtn} onPress={toggleRepeat}>
                                <Repeat color={isRepeating ? "#FEF08A" : "#FAFAF9"} size={24} />
                            </TouchableOpacity>

                            <TouchableOpacity onPress={playPrevious} style={styles.fsIconBtn} disabled={!hasPrev}>
                                <SkipBack color={hasPrev ? "#FAFAF9" : "#555"} size={32} fill={hasPrev ? "#FAFAF9" : "transparent"} />
                            </TouchableOpacity>

                            <TouchableOpacity onPress={togglePlayPause} style={styles.fsPlayCircle} disabled={loadingAudio}>
                                {loadingAudio ? (
                                    <ActivityIndicator color="#09090B" size="large" />
                                ) : isPlaying ? (
                                    <Pause color="#09090B" size={32} fill="#09090B" />
                                ) : (
                                    <Play color="#09090B" size={32} fill="#09090B" style={{ marginLeft: 4 }} />
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity onPress={playNext} style={styles.fsIconBtn} disabled={!hasNext}>
                                <SkipForward color={hasNext ? "#FAFAF9" : "#555"} size={32} fill={hasNext ? "#FAFAF9" : "transparent"} />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.fsIconBtn} onPress={() => setShowQueueModal(true)}>
                                <ListMusic color="#FAFAF9" size={24} />
                            </TouchableOpacity>
                        </View>
                    </ScrollView>

                </BlurView>
            </Modal>

            {/* Playlist Modal */}
            <AddToPlaylistModal
                visible={showPlaylistModal}
                onClose={() => setShowPlaylistModal(false)}
                track={currentTrack}
            />



            {/* Queue Modal */}
            <Modal visible={showQueueModal} animationType="slide" transparent={true} onRequestClose={() => setShowQueueModal(false)}>
                <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowQueueModal(false)} activeOpacity={1}>
                    <View style={[styles.bottomSheet, { height: '80%' }]}>
                        <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
                        <View style={styles.sheetHandle} />
                        <Text style={styles.sheetTitle}>Up Next</Text>

                        <View style={{ flex: 1, marginTop: 10 }}>
                            {queue.map((track, i) => (
                                <TouchableOpacity
                                    key={track.id + i}
                                    style={[styles.queueItem, i === currentIndex && styles.activeQueueItem]}
                                    onPress={() => {
                                        jumpTo(i);
                                        setShowQueueModal(false);
                                    }}
                                >
                                    <Image source={{ uri: track.image[1]?.url || track.image[0]?.url }} style={styles.queueImage} />
                                    <View style={styles.queueInfo}>
                                        <Text style={[styles.queueTitle, i === currentIndex && { color: '#FEF08A' }]} numberOfLines={1}>
                                            {track.name}
                                        </Text>
                                        <Text style={styles.queueArtist} numberOfLines={1}>{track.primaryArtists}</Text>
                                    </View>
                                    {i === currentIndex && <Play color="#FEF08A" size={20} />}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    // Sticky Player Styles
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.75)',
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        position: 'absolute',
        // bottom is set dynamically via style prop: { bottom: insets.bottom + 105 }
        left: 20,
        right: 20,
        borderRadius: 35,
        overflow: 'hidden',
        zIndex: 10,
        elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20
    },
    cover: { width: 45, height: 45, borderRadius: 12 },
    info: { flex: 1, marginLeft: 12, marginRight: 10 },
    title: { color: '#18181B', fontSize: 16, fontWeight: 'bold' },
    artist: { color: '#52525B', fontSize: 13, marginTop: 2 },
    controls: { flexDirection: 'row', alignItems: 'center', paddingRight: 5 },
    iconBtn: { padding: 5, marginHorizontal: 2 },
    playBtn: { padding: 8, marginHorizontal: 5 },

    // Full Screen Player Styles
    fullScreenContainer: { flex: 1, paddingTop: 40, paddingBottom: 20 },
    fsTopBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, alignItems: 'center' },
    fsTopRight: { flexDirection: 'row', alignItems: 'center' },
    fsIconBtn: { padding: 10 },

    fsArtContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 15 },
    fsArt: { width: width - 80, height: width - 80, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 10 },

    fsInfoContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 30, marginBottom: 15 },
    fsTitle: { fontSize: 28, fontWeight: 'bold', color: '#FAFAF9', marginBottom: 5 },
    fsArtist: { fontSize: 18, color: '#A8A29E' },
    fsAddBtn: { padding: 10 },

    progressContainer: { paddingHorizontal: 30, marginBottom: 30 },
    slider: { width: '100%', height: 40 },
    timeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 5 },
    timeText: { color: '#A8A29E', fontSize: 12 },

    fsControls: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', paddingHorizontal: 20 },
    fsPlayCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#F43F5E', justifyContent: 'center', alignItems: 'center', shadowColor: '#F43F5E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 5 },

    // Modals
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
    bottomSheet: { backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', borderBottomWidth: 0 },
    sheetHandle: { width: 40, height: 5, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
    sheetTitle: { color: '#FAFAF9', fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    sheetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.05)' },
    sheetText: { color: '#FAFAF9', fontSize: 18, marginLeft: 15 },

    // Queue List
    queueItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.05)' },
    activeQueueItem: { backgroundColor: 'rgba(244, 63, 94, 0.1)', borderRadius: 8, paddingHorizontal: 10, marginHorizontal: -10 },
    queueImage: { width: 45, height: 45, borderRadius: 6 },
    queueInfo: { flex: 1, marginLeft: 15 },
    queueTitle: { color: '#FAFAF9', fontSize: 16, fontWeight: '500' },
    queueArtist: { color: '#A8A29E', fontSize: 14, marginTop: 4 },
});
