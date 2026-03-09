import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, Trash2, Play, ChevronLeft, MoreVertical, Music } from 'lucide-react-native';
import { getPlaylists, createPlaylist, deletePlaylist, removeSongFromPlaylist } from '../utils/PlaylistManager';
import { usePlayer } from '../utils/PlayerContext';
import { Theme, GlobalStyles } from '../utils/Theme';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

export default function PlaylistsScreen({ navigation }) {
    const [playlists, setPlaylists] = useState([]);
    const [activePlaylist, setActivePlaylist] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');

    const { playPlaylist } = usePlayer();

    const loadPlaylists = async () => {
        const data = await getPlaylists();
        setPlaylists(data);
        if (activePlaylist) {
            const updated = data.find(p => p.id === activePlaylist.id);
            setActivePlaylist(updated || null);
        }
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', loadPlaylists);
        return unsubscribe;
    }, [navigation, activePlaylist]);

    const handleCreate = async () => {
        if (!newPlaylistName.trim()) return;
        await createPlaylist(newPlaylistName.trim());
        setNewPlaylistName('');
        setShowCreateModal(false);
        loadPlaylists();
    };

    const handleDelete = (id) => {
        Alert.alert("Delete Playlist", "This action cannot be undone.", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    await deletePlaylist(id);
                    loadPlaylists();
                }
            }
        ]);
    };

    const handleRemoveSong = async (songId) => {
        await removeSongFromPlaylist(activePlaylist.id, songId);
        loadPlaylists();
    }

    if (activePlaylist) {
        return (
            <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
                <View style={styles.playlistHeaderContainer}>
                    <LinearGradient
                        colors={[Theme.colors.primary + '40', 'transparent']}
                        style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.navBar}>
                        <TouchableOpacity onPress={() => setActivePlaylist(null)} style={styles.backBtn}>
                            <ChevronLeft color={Theme.colors.text} size={28} />
                        </TouchableOpacity>
                        <Text style={styles.navTitle} numberOfLines={1}>{activePlaylist.name}</Text>
                        <TouchableOpacity style={styles.moreBtn}>
                            <MoreVertical color={Theme.colors.text} size={24} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.headerContent}>
                        <View style={styles.playlistArtLarge}>
                            {activePlaylist.songs?.[0] ? (
                                <Image source={{ uri: activePlaylist.songs[0].image[2]?.url }} style={styles.artLarge} />
                            ) : (
                                <View style={[styles.artLarge, styles.artPlaceholder]}>
                                    <Music color={Theme.colors.textMuted} size={48} />
                                </View>
                            )}
                        </View>
                        <View style={styles.headerInfo}>
                            <Text style={styles.playlistNameLarge}>{activePlaylist.name}</Text>
                            <Text style={styles.playlistMeta}>{activePlaylist.songs.length} tracks • Created by You</Text>
                            <TouchableOpacity
                                style={styles.mainPlayBtn}
                                onPress={() => playPlaylist(activePlaylist.songs)}
                                disabled={activePlaylist.songs.length === 0}
                            >
                                <Play color={Theme.colors.background} size={20} fill={Theme.colors.background} />
                                <Text style={styles.playText}>PLAY ALL</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <FlatList
                    data={activePlaylist.songs}
                    keyExtractor={(item, index) => item.id + '-' + index}
                    contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20 }}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity
                            style={styles.trackRow}
                            onPress={() => playPlaylist(activePlaylist.songs, index)}
                        >
                            <Image source={{ uri: item.image?.[1]?.url || item.image?.[0]?.url }} style={styles.trackThumb} />
                            <View style={styles.trackInfo}>
                                <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                                <Text style={styles.trackArtist} numberOfLines={1}>{item.primaryArtists}</Text>
                            </View>
                            <TouchableOpacity onPress={() => handleRemoveSong(item.id)} style={styles.removeBtn}>
                                <Trash2 color={Theme.colors.textMuted} size={18} />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={<Text style={styles.emptyText}>Empty Playlist</Text>}
                />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background, paddingTop: 60 }}>
            <View style={styles.topHeader}>
                <Text style={GlobalStyles.headerText}>Library</Text>
                <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreateModal(true)}>
                    <Plus color={Theme.colors.primary} size={28} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={playlists}
                keyExtractor={item => item.id}
                numColumns={2}
                contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 120 }}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.playlistTile} onPress={() => setActivePlaylist(item)}>
                        <View style={styles.tileArtContainer}>
                            {item.songs?.[0] ? (
                                <Image source={{ uri: item.songs[0].image[1]?.url }} style={styles.tileArt} />
                            ) : (
                                <View style={[styles.tileArt, styles.tilePlaceholder]}>
                                    <Music color={Theme.colors.textMuted} size={32} />
                                </View>
                            )}
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.6)']}
                                style={styles.tileGradient}
                            />
                            <View style={styles.tilePlay}>
                                <Play color="#fff" size={14} fill="#fff" />
                            </View>
                        </View>
                        <Text style={styles.tileName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.tileCount}>{item.songs?.length || 0} songs</Text>
                        <TouchableOpacity style={styles.tileDelete} onPress={() => handleDelete(item.id)}>
                            <Trash2 color={Theme.colors.textMuted} size={16} />
                        </TouchableOpacity>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Music color={Theme.colors.surface} size={64} style={{ marginBottom: 16 }} />
                        <Text style={styles.emptyText}>No playlists yet</Text>
                        <TouchableOpacity style={styles.emptyCreateBtn} onPress={() => setShowCreateModal(true)}>
                            <Text style={styles.emptyCreateText}>Create Playlist</Text>
                        </TouchableOpacity>
                    </View>
                }
            />

            <Modal visible={showCreateModal} transparent animationType="fade">
                <BlurView intensity={80} tint="dark" style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Collection</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Playlist Name"
                            placeholderTextColor={Theme.colors.textMuted}
                            value={newPlaylistName}
                            onChangeText={setNewPlaylistName}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.modalBtn} onPress={() => setShowCreateModal(false)}>
                                <Text style={styles.modalBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: Theme.colors.primary, borderWidth: 0 }]} onPress={handleCreate}>
                                <Text style={[styles.modalBtnText, { color: Theme.colors.background, fontWeight: 'bold' }]}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </BlurView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 25 },
    createBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.border,
    },
    playlistTile: {
        width: (width - 50) / 2,
        margin: 10,
        backgroundColor: Theme.colors.surface,
        borderRadius: 20,
        padding: 12,
        borderWidth: 1,
        borderColor: Theme.colors.border,
    },
    tileArtContainer: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 14,
        overflow: 'hidden',
        marginBottom: 12,
        position: 'relative',
    },
    tileArt: { width: '100%', height: '100%' },
    tilePlaceholder: { backgroundColor: Theme.colors.surfaceDark, justifyContent: 'center', alignItems: 'center' },
    tileGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%' },
    tilePlay: {
        position: 'absolute', bottom: 8, right: 8,
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: Theme.colors.primary,
        justifyContent: 'center', alignItems: 'center',
    },
    tileName: { color: Theme.colors.text, fontSize: 16, fontWeight: '700', marginBottom: 2 },
    tileCount: { color: Theme.colors.textMuted, fontSize: 13 },
    tileDelete: { position: 'absolute', top: 18, right: 18, padding: 4 },

    // Active Playlist
    playlistHeaderContainer: { paddingTop: 50, paddingBottom: 30 },
    navBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, height: 50, marginBottom: 20 },
    backBtn: { padding: 5 },
    navTitle: { flex: 1, fontSize: 18, fontWeight: 'bold', color: Theme.colors.text, textAlign: 'center' },
    moreBtn: { padding: 5 },
    headerContent: { flexDirection: 'row', paddingHorizontal: 20, alignItems: 'center' },
    playlistArtLarge: { width: 120, height: 120, borderRadius: 16, overflow: 'hidden', elevation: 20 },
    artLarge: { width: '100%', height: '100%' },
    artPlaceholder: { backgroundColor: Theme.colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Theme.colors.border },
    headerInfo: { flex: 1, marginLeft: 20 },
    playlistNameLarge: { color: Theme.colors.text, fontSize: 24, fontWeight: '900', marginBottom: 6 },
    playlistMeta: { color: Theme.colors.textMuted, fontSize: 14, marginBottom: 15 },
    mainPlayBtn: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 20, paddingVertical: 10,
        borderRadius: 25, alignSelf: 'flex-start',
    },
    playText: { color: Theme.colors.background, fontWeight: '900', marginLeft: 8, fontSize: 14 },

    trackRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 12 },
    trackThumb: { width: 48, height: 48, borderRadius: 8 },
    trackInfo: { flex: 1, marginLeft: 15 },
    trackName: { color: Theme.colors.text, fontSize: 15, fontWeight: '600' },
    trackArtist: { color: Theme.colors.textMuted, fontSize: 13, marginTop: 2 },
    removeBtn: { padding: 10 },

    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
    emptyText: { color: Theme.colors.textMuted, fontSize: 16, fontWeight: '500' },
    emptyCreateBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 25, borderWidth: 1, borderColor: Theme.colors.primary },
    emptyCreateText: { color: Theme.colors.primary, fontWeight: 'bold' },

    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '85%', backgroundColor: Theme.colors.surfaceDark, borderRadius: 24, padding: 30, borderWidth: 1, borderColor: Theme.colors.border },
    modalTitle: { color: Theme.colors.text, fontSize: 22, fontWeight: '900', marginBottom: 25, textAlign: 'center' },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', color: Theme.colors.text, borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 25, borderWidth: 1, borderColor: Theme.colors.border },
    modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
    modalBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 14, borderColor: Theme.colors.border, borderWidth: 1, marginHorizontal: 6 },
    modalBtnText: { color: Theme.colors.text, fontSize: 15, fontWeight: '600' }
});
