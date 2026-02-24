import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePlayer } from '../utils/PlayerContext';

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
        <View style={{ flex: 1, backgroundColor: '#09090B', paddingTop: 50 }}>
            <Text style={styles.header}>Recently Played</Text>
            {history.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No play history yet</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item, index) => item.id + '-' + index}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity style={styles.trackItem} onPress={() => playPlaylist(history, index)}>
                            <Image source={{ uri: item.image?.[1]?.url || item.image?.[0]?.url || 'https://via.placeholder.com/50' }} style={styles.trackImage} />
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
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        color: '#94A3B8',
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
