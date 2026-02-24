import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, TextInput, Alert } from 'react-native';
import { Plus, X, CheckCircle2 } from 'lucide-react-native';
import { getPlaylists, createPlaylist, addSongToPlaylist } from '../utils/PlaylistManager';

export default function AddToPlaylistModal({ visible, onClose, track }) {
    const [playlists, setPlaylists] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');

    useEffect(() => {
        if (visible) {
            loadPlaylists();
            setIsCreating(false);
            setNewPlaylistName('');
        }
    }, [visible]);

    const loadPlaylists = async () => {
        const data = await getPlaylists();
        setPlaylists(data);
    };

    const handleCreate = async () => {
        if (!newPlaylistName.trim()) return;
        const newPlaylist = await createPlaylist(newPlaylistName.trim());
        if (newPlaylist && track) {
            await addSongToPlaylist(newPlaylist.id, track);
            Alert.alert("Success", `Added to ${newPlaylist.name}`);
            onClose();
        }
        setIsCreating(false);
    };

    const handleSelectPlaylist = async (playlist) => {
        if (!track) return;
        const success = await addSongToPlaylist(playlist.id, track);
        if (success) {
            Alert.alert("Success", `Added to ${playlist.name}`);
        } else {
            Alert.alert("Notice", "Song might already be in the playlist.");
        }
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Add to Playlist</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X color="#CBD5E1" size={24} />
                        </TouchableOpacity>
                    </View>

                    {isCreating ? (
                        <View style={styles.createBox}>
                            <TextInput
                                style={styles.input}
                                placeholder="New Playlist Name"
                                placeholderTextColor="#94A3B8"
                                value={newPlaylistName}
                                onChangeText={setNewPlaylistName}
                                autoFocus
                            />
                            <View style={styles.createActions}>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => setIsCreating(false)}>
                                    <Text style={styles.actionBtnText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#F43F5E', borderWidth: 0 }]} onPress={handleCreate}>
                                    <Text style={[styles.actionBtnText, { color: '#FAFAF9', fontWeight: 'bold' }]}>Create & Add</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <>
                            <TouchableOpacity style={styles.newBtn} onPress={() => setIsCreating(true)}>
                                <View style={styles.iconBox}>
                                    <Plus color="#F43F5E" size={24} />
                                </View>
                                <Text style={styles.newBtnText}>New Playlist</Text>
                            </TouchableOpacity>

                            <FlatList
                                data={playlists}
                                keyExtractor={item => item.id}
                                renderItem={({ item }) => (
                                    <TouchableOpacity style={styles.playlistRow} onPress={() => handleSelectPlaylist(item)}>
                                        <Text style={styles.playlistName}>{item.name}</Text>
                                        <CheckCircle2 color="#94A3B8" size={20} />
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={<Text style={styles.empty}>No playlists found.</Text>}
                            />
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    container: { backgroundColor: '#09090B', borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.05)', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    title: { color: '#FAFAF9', fontSize: 20, fontWeight: 'bold' },
    closeBtn: { padding: 5 },

    newBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    iconBox: { width: 50, height: 50, backgroundColor: 'rgba(244, 63, 94, 0.1)', borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
    newBtnText: { color: '#FAFAF9', fontSize: 18, marginLeft: 15, fontWeight: '500' },

    playlistRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.05)' },
    playlistName: { color: '#FAFAF9', fontSize: 16 },
    empty: { color: '#94A3B8', textAlign: 'center', marginTop: 20 },

    createBox: { marginTop: 10 },
    input: { backgroundColor: 'rgba(255, 255, 255, 0.05)', color: '#CBD5E1', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
    createActions: { flexDirection: 'row', justifyContent: 'space-between' },
    actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#94A3B8', alignItems: 'center', marginHorizontal: 5 },
    actionBtnText: { color: '#CBD5E1', fontSize: 16 }
});
