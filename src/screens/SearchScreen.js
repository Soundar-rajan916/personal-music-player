import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Search as SearchIcon, Play, X, ListMusic } from 'lucide-react-native';
import { searchSongs, searchAlbums } from '../utils/api';
import { usePlayer } from '../utils/PlayerContext';
import { Theme, GlobalStyles } from '../utils/Theme';

export default function SearchScreen({ navigation }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const { playSong } = usePlayer();

    const debounceTimer = useRef(null);

    const handleSearch = async (text) => {
        setQuery(text);
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        if (!text.trim()) {
            setResults([]);
            return;
        }

        debounceTimer.current = setTimeout(async () => {
            setLoading(true);
            try {
                const [songs, albums] = await Promise.all([
                    searchSongs(text, 10),
                    searchAlbums(text, 10)
                ]);

                // Combine and sort or group
                setResults([...songs, ...albums]);
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        }, 500);
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
    };

    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background, paddingTop: 60 }}>
            <View style={styles.headerRow}>
                <Text style={GlobalStyles.headerText}>Explore</Text>
            </View>

            <View style={styles.searchContainer}>
                <BlurView intensity={40} tint="dark" style={styles.searchBar}>
                    <SearchIcon color={Theme.colors.primary} size={20} />
                    <TextInput
                        style={styles.input}
                        placeholder="Songs, artists, or albums"
                        placeholderTextColor={Theme.colors.textMuted}
                        value={query}
                        onChangeText={handleSearch}
                        returnKeyType="search"
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={clearSearch}>
                            <X color={Theme.colors.textMuted} size={20} />
                        </TouchableOpacity>
                    )}
                </BlurView>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={Theme.colors.primary} />
                </View>
            ) : results.length > 0 ? (
                <FlatList
                    data={results}
                    keyExtractor={(item, index) => item.id + index}
                    contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20 }}
                    renderItem={({ item }) => {
                        const isAlbum = item.type === 'album';
                        return (
                            <TouchableOpacity
                                style={styles.trackRow}
                                onPress={() => {
                                    if (isAlbum) {
                                        navigation.navigate('AlbumDetail', { albumId: item.id });
                                    } else {
                                        playSong(item);
                                    }
                                }}
                            >
                                <View style={styles.imageWrapper}>
                                    <Image source={{ uri: item.image[1]?.url || item.image[0]?.url }} style={styles.trackImage} />
                                    <View style={[styles.playOverlay, isAlbum && { backgroundColor: Theme.colors.secondary }]}>
                                        {isAlbum ? (
                                            <ListMusic color="#fff" size={12} />
                                        ) : (
                                            <Play color="#fff" size={14} fill="#fff" />
                                        )}
                                    </View>
                                </View>
                                <View style={styles.trackInfo}>
                                    <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                                    <Text style={styles.trackArtist} numberOfLines={1}>
                                        {isAlbum ? 'Album' : 'Song'} • {item.primaryArtists}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <SearchIcon color={Theme.colors.surface} size={80} strokeWidth={1} style={{ marginBottom: 20 }} />
                    <Text style={styles.emptyTitle}>{query.length > 0 ? 'No results found' : 'Ready to listen?'}</Text>
                    <Text style={styles.emptySubtitle}>
                        {query.length > 0 ? "We couldn't find what you're looking for." : "Search for your favorite tracks or albums."}
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    headerRow: { paddingHorizontal: 25, marginBottom: 20 },
    searchContainer: { paddingHorizontal: 20, marginBottom: 25 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.surface,
        borderRadius: 20,
        paddingHorizontal: 20,
        height: 60,
        borderWidth: 1,
        borderColor: Theme.colors.border,
        overflow: 'hidden'
    },
    input: {
        flex: 1,
        color: Theme.colors.text,
        marginLeft: 12,
        fontSize: 16,
        fontWeight: '500'
    },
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
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 100 },
    emptyTitle: { color: Theme.colors.text, fontSize: 20, fontWeight: '900', marginBottom: 8 },
    emptySubtitle: { color: Theme.colors.textMuted, fontSize: 14, textAlign: 'center', paddingHorizontal: 50 }
});
