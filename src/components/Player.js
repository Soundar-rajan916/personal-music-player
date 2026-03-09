import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Modal, Dimensions, ScrollView, Animated } from 'react-native';
import { Play, Pause, SkipForward, SkipBack, Plus, ChevronDown, ListMusic, Shuffle, Repeat, Star, Heart, Share2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayer } from '../utils/PlayerContext';
import { Theme } from '../utils/Theme';
import AddToPlaylistModal from './AddToPlaylistModal';

const { width, height } = Dimensions.get('window');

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

    // Animation for rotating disk
    const rotateAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isPlaying) {
            Animated.loop(
                Animated.timing(rotateAnim, {
                    toValue: 1,
                    duration: 10000,
                    useNativeDriver: true,
                })
            ).start();
        } else {
            rotateAnim.stopAnimation();
        }
    }, [isPlaying]);

    if (!currentTrack) return null;

    const imageUrl = currentTrack.image && (currentTrack.image[2]?.url || currentTrack.image[1]?.url);
    const hasNext = queue.length > 0 && currentIndex < queue.length - 1;
    const hasPrev = queue.length > 0 && currentIndex > 0;

    const rotation = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    return (
        <>
            {/* Docked Glass Capsule Player */}
            {!isFullScreen && (
                <TouchableOpacity
                    onPress={() => setIsFullScreen(true)}
                    activeOpacity={0.9}
                    style={[styles.container, { bottom: insets.bottom + 105 }]}
                >
                    <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
                    <LinearGradient
                        colors={['rgba(255,255,255,0.1)', 'transparent']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                    />
                    <Image source={{ uri: imageUrl || 'https://via.placeholder.com/50' }} style={styles.cover} />
                    <View style={styles.info}>
                        <Text style={styles.title} numberOfLines={1}>{currentTrack.name}</Text>
                        <Text style={styles.artist} numberOfLines={1}>{currentTrack.primaryArtists}</Text>
                    </View>

                    <View style={styles.controls}>
                        <TouchableOpacity onPress={togglePlayPause} style={styles.playBtn} disabled={loadingAudio}>
                            {loadingAudio ? (
                                <ActivityIndicator color={Theme.colors.primary} size="small" />
                            ) : isPlaying ? (
                                <Pause color={Theme.colors.text} size={24} fill={Theme.colors.text} />
                            ) : (
                                <Play color={Theme.colors.text} size={24} fill={Theme.colors.text} />
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={playNext} style={styles.iconBtn} disabled={!hasNext}>
                            <SkipForward color={hasNext ? Theme.colors.text : Theme.colors.textMuted} size={22} fill={hasNext ? Theme.colors.text : "transparent"} />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            )}

            {/* Full Screen Luminescent Player */}
            <Modal visible={isFullScreen} animationType="slide" transparent={true}>
                <View style={styles.fullScreenWrapper}>
                    <Image source={{ uri: imageUrl }} blurRadius={50} style={styles.bgImage} />
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(2, 6, 23, 0.85)' }]} />

                    <View style={[styles.fsTopBar, { marginTop: insets.top + 10 }]}>
                        <TouchableOpacity onPress={() => setIsFullScreen(false)} style={styles.fsTopBtn}>
                            <ChevronDown color={Theme.colors.text} size={32} />
                        </TouchableOpacity>
                        <Text style={styles.nowPlayingText}>NOW PLAYING</Text>
                        <TouchableOpacity style={styles.fsTopBtn}>
                            <Share2 color={Theme.colors.text} size={22} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.fsMainContent}>
                        {/* High Impact Visual: Rotating Disk */}
                        <View style={styles.diskOuter}>
                            <Animated.View style={[styles.diskInner, { transform: [{ rotate: rotation }] }]}>
                                <Image source={{ uri: imageUrl }} style={styles.fsArtDisc} />
                                <View style={styles.diskHole} />
                            </Animated.View>
                        </View>

                        <View style={styles.trackDetails}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fsTitle} numberOfLines={2}>{currentTrack.name}</Text>
                                <Text style={styles.fsArtist} numberOfLines={1}>{currentTrack.primaryArtists}</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowPlaylistModal(true)} style={styles.favBtn}>
                                <Heart color={Theme.colors.accent} size={28} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.playerSection}>
                            <View style={styles.progressSection}>
                                <Slider
                                    style={styles.slider}
                                    minimumValue={0}
                                    maximumValue={duration || 1}
                                    value={position || 0}
                                    minimumTrackTintColor={Theme.colors.primary}
                                    maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                                    thumbTintColor={Theme.colors.primary}
                                    onSlidingComplete={seekTo}
                                />
                                <View style={styles.timeRow}>
                                    <Text style={styles.timeText}>{formatTime(position)}</Text>
                                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                                </View>
                            </View>

                            <View style={styles.mainControlsRow}>
                                <TouchableOpacity onPress={toggleRepeat}>
                                    <Repeat color={isRepeating ? Theme.colors.primary : Theme.colors.textMuted} size={24} />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={playPrevious} disabled={!hasPrev}>
                                    <SkipBack color={hasPrev ? Theme.colors.text : Theme.colors.textMuted} size={36} fill={hasPrev ? Theme.colors.text : "transparent"} />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={togglePlayPause} style={styles.fsPlayCircle} disabled={loadingAudio}>
                                    {loadingAudio ? (
                                        <ActivityIndicator color={Theme.colors.background} size="large" />
                                    ) : isPlaying ? (
                                        <Pause color={Theme.colors.background} size={36} fill={Theme.colors.background} />
                                    ) : (
                                        <Play color={Theme.colors.background} size={36} fill={Theme.colors.background} style={{ marginLeft: 4 }} />
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity onPress={playNext} disabled={!hasNext}>
                                    <SkipForward color={hasNext ? Theme.colors.text : Theme.colors.textMuted} size={36} fill={hasNext ? Theme.colors.text : "transparent"} />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={() => setShowQueueModal(true)}>
                                    <ListMusic color={Theme.colors.text} size={24} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Sub-Modals */}
                <AddToPlaylistModal
                    visible={showPlaylistModal}
                    onClose={() => setShowPlaylistModal(false)}
                    track={currentTrack}
                />

                <Modal visible={showQueueModal} animationType="slide" transparent={true}>
                    <BlurView intensity={90} tint="dark" style={styles.queueOverlay}>
                        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 20 }]}>
                            <View style={styles.sheetHandle} />
                            <Text style={styles.sheetTitle}>UP NEXT</Text>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {queue.map((track, i) => (
                                    <TouchableOpacity
                                        key={track.id + i}
                                        style={[styles.queueItem, i === currentIndex && styles.activeQueueItem]}
                                        onPress={() => {
                                            jumpTo(i);
                                            setShowQueueModal(false);
                                        }}
                                    >
                                        <Image source={{ uri: track.image[1]?.url }} style={styles.queueImage} />
                                        <View style={styles.queueInfo}>
                                            <Text style={[styles.queueTitle, i === currentIndex && { color: Theme.colors.primary }]} numberOfLines={1}>
                                                {track.name}
                                            </Text>
                                            <Text style={styles.queueArtist} numberOfLines={1}>{track.primaryArtists}</Text>
                                        </View>
                                        {i === currentIndex && <View style={styles.pulseDot} />}
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                            <TouchableOpacity style={styles.closeQueueBtn} onPress={() => setShowQueueModal(false)}>
                                <Text style={styles.closeQueueText}>CLOSE</Text>
                            </TouchableOpacity>
                        </View>
                    </BlurView>
                </Modal>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderWidth: 1.5,
        borderColor: Theme.colors.border,
        position: 'absolute',
        left: 16,
        right: 16,
        borderRadius: 40,
        overflow: 'hidden',
        zIndex: 100,
        elevation: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.6, shadowRadius: 30
    },
    cover: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: Theme.colors.primary },
    info: { flex: 1, marginLeft: 16, marginRight: 10 },
    title: { color: Theme.colors.text, fontSize: 15, fontWeight: '800' },
    artist: { color: Theme.colors.textMuted, fontSize: 12, marginTop: 2 },
    controls: { flexDirection: 'row', alignItems: 'center' },
    iconBtn: { padding: 8 },
    playBtn: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center', alignItems: 'center'
    },

    // Full Screen
    fullScreenWrapper: { flex: 1, backgroundColor: Theme.colors.background },
    bgImage: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
    fsTopBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, alignItems: 'center', height: 60 },
    fsTopBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
    nowPlayingText: { color: Theme.colors.text, fontSize: 12, fontWeight: '900', letterSpacing: 3 },
    fsMainContent: { flex: 1, justifyContent: 'space-around', paddingBottom: 40 },
    diskOuter: {
        alignSelf: 'center',
        width: width * 0.85, aspectRatio: 1,
        borderRadius: width, backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 15, borderColor: 'rgba(255,255,255,0.02)'
    },
    diskInner: { width: '100%', height: '100%', borderRadius: width, overflow: 'hidden', position: 'relative' },
    fsArtDisc: { width: '100%', height: '100%' },
    diskHole: {
        position: 'absolute', top: '50%', left: '50%',
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: Theme.colors.background,
        marginTop: -30, marginLeft: -30,
        borderWidth: 5, borderColor: 'rgba(255,255,255,0.1)'
    },
    trackDetails: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 30 },
    fsTitle: { fontSize: 32, fontWeight: '900', color: Theme.colors.text, marginBottom: 8, letterSpacing: -1 },
    fsArtist: { fontSize: 18, color: Theme.colors.primary, fontWeight: '600' },
    favBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
    playerSection: { paddingHorizontal: 20 },
    progressSection: { marginBottom: 30 },
    slider: { width: '100%', height: 40 },
    timeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15 },
    timeText: { color: Theme.colors.textMuted, fontSize: 12, fontWeight: 'bold' },
    mainControlsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10 },
    fsPlayCircle: {
        width: 84, height: 84, borderRadius: 42,
        backgroundColor: Theme.colors.primary,
        justifyContent: 'center', alignItems: 'center',
        elevation: 15, shadowColor: Theme.colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 15
    },

    // Queue
    queueOverlay: { flex: 1, justifyContent: 'flex-end' },
    bottomSheet: { backgroundColor: Theme.colors.surfaceDark, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, height: '85%', borderWidth: 1, borderColor: Theme.colors.border },
    sheetHandle: { width: 40, height: 4, backgroundColor: Theme.colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: 24 },
    sheetTitle: { color: Theme.colors.text, fontSize: 14, fontWeight: '900', letterSpacing: 4, textAlign: 'center', marginBottom: 20 },
    queueItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
    activeQueueItem: { backgroundColor: 'rgba(34, 211, 238, 0.05)', borderRadius: 16, paddingHorizontal: 12, marginHorizontal: -12 },
    queueImage: { width: 52, height: 52, borderRadius: 12 },
    queueInfo: { flex: 1, marginLeft: 16 },
    queueTitle: { color: Theme.colors.text, fontSize: 16, fontWeight: '700' },
    queueArtist: { color: Theme.colors.textMuted, fontSize: 13, marginTop: 4 },
    pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Theme.colors.primary },
    closeQueueBtn: { marginTop: 20, width: '100%', height: 56, borderRadius: 16, backgroundColor: Theme.colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Theme.colors.border },
    closeQueueText: { color: Theme.colors.text, fontWeight: '900', letterSpacing: 2 }
});
