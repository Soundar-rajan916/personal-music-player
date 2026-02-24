import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, Trash2, Play, ChevronLeft } from 'lucide-react-native';
import { getPlaylists, createPlaylist, deletePlaylist, removeSongFromPlaylist } from '../utils/PlaylistManager';
import { usePlayer } from '../utils/PlayerContext';

export default function PlaylistsScreen({ navigation }) {
    const [playlists, setPlaylists] = useState([]);
    const [activePlaylist, setActivePlaylist] = useState(null); // When a playlist is opened
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');

    const { playPlaylist, playSong } = usePlayer();

    const loadPlaylists = async () => {
        const data = await getPlaylists();
        setPlaylists(data);
        // Refresh active playlist if open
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
        Alert.alert("Delete Playlist", "Are you sure?", [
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

    // --- CONDITIONAL RENDERING ---
    if (activePlaylist) {
        return (
            <View style={{ flex: 1, backgroundColor: '#09090B', paddingTop: 50 }}>
                <View style={styles.playlistHeader}>
                    <TouchableOpacity onPress={() => setActivePlaylist(null)} style={styles.backBtn}>
                        <ChevronLeft color="#FAFAF9" size={32} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle} numberOfLines={1}>{activePlaylist.name}</Text>
                </View>

                <View style={styles.actionRow}>
                    <Text style={styles.songCount}>{activePlaylist.songs.length} songs</Text>
                    {activePlaylist.songs.length > 0 && (
                        <TouchableOpacity style={styles.playAllBtn} onPress={() => playPlaylist(activePlaylist.songs)}>
                            <Play color="#FAFAF9" size={20} fill="#FAFAF9" />
                            <Text style={styles.playAllText}>Play All</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <FlatList
                    data={activePlaylist.songs}
                    keyExtractor={(item, index) => item.id + '-' + index}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    renderItem={({ item, index }) => (
                        <View style={styles.trackItem}>
                            <Image source={{ uri: item.image?.[1]?.url || item.image?.[0]?.url || 'https://via.placeholder.com/50' }} style={styles.trackImage} />
                            <View style={styles.trackInfo}>
                                <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                                <Text style={styles.trackArtist} numberOfLines={1}>{item.primaryArtists}</Text>
                            </View>
                            <TouchableOpacity onPress={() => playPlaylist(activePlaylist.songs, index)} style={styles.iconBtn}>
                                <Play color="#60A5FA" size={24} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleRemoveSong(item.id)} style={styles.iconBtn}>
                                <Trash2 color="#F43F5E" size={20} />
                            </TouchableOpacity>
                        </View>
                    )}
                    ListEmptyComponent={<Text style={styles.emptyText}>No songs in this playlist yet.</Text>}
                />
            </View>
        );
    }

    // --- RENDERING PLAYLISTS LIST ---
    return (
        <View style={{ flex: 1, backgroundColor: '#09090B', paddingTop: 50 }}>
            <View style={styles.topHeader}>
                <Text style={styles.header}>Your Playlists</Text>
                <TouchableOpacity style={styles.createBtnIcon} onPress={() => setShowCreateModal(true)}>
                    <Plus color="#F43F5E" size={28} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={playlists}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.playlistCard} onPress={() => setActivePlaylist(item)}>
                        <View style={styles.playlistIconBox}>
                            <Play color="#F43F5E" size={24} fill="#F43F5E" />
                        </View>
                        <View style={styles.playlistInfo}>
                            <Text style={styles.playlistName}>{item.name}</Text>
                            <Text style={styles.playlistCount}>{item.songs?.length || 0} songs</Text>
                        </View>
                        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                            <Trash2 color="#94A3B8" size={20} />
                        </TouchableOpacity>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>You haven't created any playlists yet.</Text>}
            />

            {/* CREATE PLAYLIST MODAL */}
            <Modal visible={showCreateModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Playlist</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Playlist Name"
                            placeholderTextColor="#888"
                            value={newPlaylistName}
                            onChangeText={setNewPlaylistName}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.modalBtn} onPress={() => setShowCreateModal(false)}>
                                <Text style={styles.modalBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#F43F5E', borderWidth: 0 }]} onPress={handleCreate}>
                                <Text style={[styles.modalBtnText, { color: '#FAFAF9', fontWeight: 'bold' }]}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 50 },
    topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
    header: { fontSize: 28, fontWeight: 'bold', color: '#FAFAF9' },
    createBtnIcon: { padding: 5 },
    emptyText: { color: '#94A3B8', fontSize: 16, textAlign: 'center', marginTop: 40 },

    // List Cards
    playlistCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', marginHorizontal: 20, marginBottom: 15, borderRadius: 12, padding: 15, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
    playlistIconBox: { width: 50, height: 50, backgroundColor: 'rgba(244, 63, 94, 0.1)', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    playlistInfo: { flex: 1, marginLeft: 15 },
    playlistName: { color: '#FAFAF9', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
    playlistCount: { color: '#A8A29E', fontSize: 14 },
    deleteBtn: { padding: 10 },

    // Active Playlist View
    playlistHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, marginBottom: 15 },
    backBtn: { padding: 5, marginRight: 10 },
    headerTitle: { flex: 1, fontSize: 24, fontWeight: 'bold', color: '#FAFAF9' },
    actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
    songCount: { color: '#A8A29E', fontSize: 16 },
    playAllBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F43F5E', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 25 },
    playAllText: { color: '#FAFAF9', fontWeight: 'bold', marginLeft: 8, fontSize: 16 },

    // Track Items
    trackItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 15 },
    trackImage: { width: 50, height: 50, borderRadius: 8 },
    trackInfo: { flex: 1, marginLeft: 15 },
    trackName: { color: '#FAFAF9', fontSize: 16, fontWeight: '500' },
    trackArtist: { color: '#A8A29E', fontSize: 14, marginTop: 2 },
    iconBtn: { padding: 10, marginLeft: 5 },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '80%', backgroundColor: '#09090B', borderRadius: 15, padding: 25, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
    modalTitle: { color: '#FAFAF9', fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', color: '#FAFAF9', borderRadius: 8, padding: 15, fontSize: 16, marginBottom: 25, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
    modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
    modalBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 8, borderColor: '#FAFAF9', borderWidth: 1, marginHorizontal: 5 },
    modalBtnText: { color: '#FAFAF9', fontSize: 16 }
});
