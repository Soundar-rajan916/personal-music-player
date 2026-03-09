import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, ChevronLeft } from 'lucide-react-native';
import { getAlbumDetails } from '../utils/api';
import { usePlayer } from '../utils/PlayerContext';
import { Theme, GlobalStyles } from '../utils/Theme';

const { width } = Dimensions.get('window');

export default function AlbumDetailScreen({ route, navigation }) {
    const { albumId } = route.params;
    const [album, setAlbum] = useState(null);
    const [loading, setLoading] = useState(true);
    const { playPlaylist } = usePlayer();

    useEffect(() => {
        getAlbumDetails(albumId).then(data => {
            setAlbum(data);
            setLoading(false);
        });
    }, [albumId]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={Theme.colors.primary} />
            </View>
        );
    }

    if (!album) return null;

    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
            <View style={styles.topBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ChevronLeft color={Theme.colors.text} size={28} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={album.songs}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingBottom: 120 }}
                ListHeaderComponent={() => (
                    <View style={styles.header}>
                        <Image source={{ uri: album.image[2]?.url }} style={styles.albumArt} />
                        <Text style={styles.albumName}>{album.name}</Text>
                        <Text style={styles.artistName}>{album.primaryArtists}</Text>
                        <View style={styles.metaRow}>
                            <Text style={styles.metaText}>{album.year}</Text>
                            <View style={styles.dot} />
                            <Text style={styles.metaText}>{album.songs.length} Tracks</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.playAllBtn}
                            onPress={() => playPlaylist(album.songs, 0)}
                        >
                            <Play color={Theme.colors.background} size={20} fill={Theme.colors.background} />
                            <Text style={styles.playAllText}>PLAY ALL</Text>
                        </TouchableOpacity>
                    </View>
                )}
                renderItem={({ item, index }) => (
                    <TouchableOpacity
                        style={styles.trackRow}
                        onPress={() => playPlaylist(album.songs, index)}
                    >
                        <Text style={styles.trackNumber}>{index + 1}</Text>
                        <View style={styles.trackInfo}>
                            <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                            <Text style={styles.trackArtist} numberOfLines={1}>{item.primaryArtists}</Text>
                        </View>
                        <Play color={Theme.colors.textMuted} size={16} />
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Theme.colors.background },
    topBar: { position: 'absolute', top: 50, left: 20, zIndex: 10 },
    backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    header: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 20 },
    albumArt: { width: 240, height: 240, borderRadius: 20, elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 20 },
    albumName: { color: Theme.colors.text, fontSize: 32, fontWeight: '900', textAlign: 'center', marginTop: 24, letterSpacing: -1 },
    artistName: { color: Theme.colors.primary, fontSize: 18, fontWeight: '700', marginTop: 8 },
    metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
    metaText: { color: Theme.colors.textMuted, fontSize: 14, fontWeight: '600' },
    dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: Theme.colors.textMuted, marginHorizontal: 10 },
    playAllBtn: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 32, paddingVertical: 14,
        borderRadius: 30, marginTop: 30
    },
    playAllText: { color: Theme.colors.background, fontWeight: '900', marginLeft: 8, letterSpacing: 1 },
    trackRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 25 },
    trackNumber: { color: Theme.colors.textMuted, fontSize: 14, fontWeight: 'bold', width: 30 },
    trackInfo: { flex: 1, marginRight: 15 },
    trackName: { color: Theme.colors.text, fontSize: 16, fontWeight: '700' },
    trackArtist: { color: Theme.colors.textMuted, fontSize: 13, marginTop: 2 }
});
