import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Clock } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePlayer } from '../utils/PlayerContext';
import { Theme, GlobalStyles } from '../utils/Theme';

export default function HistoryScreen({ navigation }) {
    const [history, setHistory] = useState([]);
    const { playPlaylist } = usePlayer();

    const loadHistory = async () => {
        try {
            const data = await AsyncStorage.getItem('@play_history');
            if (data) setHistory(JSON.parse(data));
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadHistory();
        });
        return unsubscribe;
    }, [navigation]);

    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background, paddingTop: 60 }}>
            <View style={styles.headerRow}>
                <Text style={GlobalStyles.headerText}>History</Text>
            </View>

            {history.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Clock color={Theme.colors.surface} size={80} strokeWidth={1} style={{ marginBottom: 20 }} />
                    <Text style={styles.emptyTitle}>No history yet</Text>
                    <Text style={styles.emptySubtitle}>Songs you play will appear here for quick access.</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item, index) => item.id + '-' + index}
                    contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20 }}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity style={styles.trackRow} onPress={() => playPlaylist(history, index)}>
                            <View style={styles.imageWrapper}>
                                <Image source={{ uri: item.image?.[1]?.url || item.image?.[0]?.url || 'https://via.placeholder.com/50' }} style={styles.trackImage} />
                                <View style={styles.playOverlay}>
                                    <Play color="#fff" size={14} fill="#fff" />
                                </View>
                            </View>
                            <View style={styles.trackInfo}>
                                <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                                <Text style={styles.trackArtist} numberOfLines={1}>{item.primaryArtists}</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    headerRow: { paddingHorizontal: 25, marginBottom: 20 },
    trackRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 12,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)'
    },
    imageWrapper: { position: 'relative' },
    trackImage: { width: 56, height: 56, borderRadius: 12 },
    playOverlay: {
        position: 'absolute', bottom: -4, right: -4,
        width: 24, height: 24, borderRadius: 12,
        backgroundColor: Theme.colors.primary,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: Theme.colors.background
    },
    trackInfo: { flex: 1, marginLeft: 16 },
    trackName: { color: Theme.colors.text, fontSize: 16, fontWeight: '700' },
    trackArtist: { color: Theme.colors.textMuted, fontSize: 13, marginTop: 4 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 100 },
    emptyTitle: { color: Theme.colors.text, fontSize: 20, fontWeight: '900', marginBottom: 8 },
    emptySubtitle: { color: Theme.colors.textMuted, fontSize: 14, textAlign: 'center', paddingHorizontal: 50 }
});
