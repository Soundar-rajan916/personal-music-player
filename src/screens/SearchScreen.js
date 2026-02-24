import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Search, Play } from 'lucide-react-native';
import { searchSongs } from '../utils/api';
import { usePlayer } from '../utils/PlayerContext';


export default function SearchScreen() {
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
            const data = await searchSongs(text);
            setResults(data);
            setLoading(false);
        }, 500); // 500ms debounce
    };

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (debounceTimer.current) clearTimeout(debounceTimer.current);
        };
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: '#09090B', paddingTop: 50 }}>
            <Text style={styles.header}>Search</Text>
            <BlurView intensity={50} tint="dark" style={[styles.searchBar, { overflow: 'hidden' }]}>
                <Search color="#94A3B8" size={20} />
                <TextInput
                    style={styles.input}
                    placeholder="Search songs, artists, albums..."
                    placeholderTextColor="#94A3B8"
                    value={query}
                    onChangeText={handleSearch}
                    returnKeyType="search"
                />
            </BlurView>

            {loading ? (
                <ActivityIndicator size="large" color="#F43F5E" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.trackItem} onPress={() => playSong(item)}>
                            <Image source={{ uri: item.image[1]?.url || item.image[0]?.url }} style={styles.trackImage} />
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
    container: {
        flex: 1,
        paddingTop: 50,
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FAFAF9',
        marginLeft: 20,
        marginBottom: 20,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        marginHorizontal: 20,
        borderRadius: 12,
        paddingHorizontal: 15,
        marginBottom: 20,
        height: 50,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    input: {
        flex: 1,
        color: '#FAFAF9',
        marginLeft: 10,
        fontSize: 16,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    trackImage: {
        width: 50,
        height: 50,
        borderRadius: 8,
    },
    trackInfo: {
        flex: 1,
        marginLeft: 15,
    },
    trackName: {
        color: '#FAFAF9',
        fontSize: 16,
        fontWeight: '500',
    },
    trackArtist: {
        color: '#A8A29E',
        fontSize: 14,
        marginTop: 2,
    },
    iconBtn: {
        padding: 10,
        marginLeft: 5,
    }
});
