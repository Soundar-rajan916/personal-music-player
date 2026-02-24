import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fetchHomeData } from '../utils/api';
import { usePlayer } from '../utils/PlayerContext';

export default function HomeScreen({ navigation }) {
    const [modules, setModules] = useState(null);
    const [loading, setLoading] = useState(true);
    const { playPlaylist } = usePlayer();

    useEffect(() => {
        fetchHomeData().then(data => {
            if (data && data.data) {
                setModules(data.data);
            }
            setLoading(false);
        });
    }, []);

    const renderSection = (title, items) => {
        if (!items || items.length === 0) return null;
        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <FlatList
                    data={items}
                    horizontal
                    keyExtractor={item => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity style={styles.card} onPress={() => playPlaylist(items, index)}>
                            <Image source={{ uri: item.image[2]?.url || item.image[0]?.url }} style={styles.cover} />
                            <Text style={styles.songTitle} numberOfLines={1}>{item.name}</Text>
                            <Text style={styles.songSubtitle} numberOfLines={1}>{item.primaryArtists}</Text>
                        </TouchableOpacity>
                    )}
                />
            </View>
        );
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color="#F43F5E" />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#09090B', paddingTop: 50 }}>
            <Text style={styles.header}>Home</Text>
            <FlatList
                data={[1]} // Dummy data just to render the sections
                renderItem={() => (
                    <View style={{ paddingBottom: 100 }}>
                        {renderSection('Trending Tamil Songs', modules?.trending?.songs)}
                        {renderSection('Tamil Love Songs', modules?.love?.songs)}
                        {renderSection('Tamil Breakup Songs', modules?.breakup?.songs)}
                        {renderSection('Tamil Party Songs', modules?.party?.songs)}
                        {renderSection('Tamil Melody Hits', modules?.melody?.songs)}
                        {renderSection('Tamil Dance Hits', modules?.dance?.songs)}
                        {renderSection('A.R. Rahman Hits', modules?.arr?.songs)}
                        {renderSection('Anirudh Musical', modules?.anirudh?.songs)}
                        {renderSection('Ilaiyaraaja Classics', modules?.raaja?.songs)}
                        {renderSection('90s Tamil Hits', modules?.retro?.songs)}
                    </View>
                )}
                keyExtractor={item => item.toString()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 50,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#09090B'
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FAFAF9',
        marginLeft: 20,
        marginBottom: 20,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FAFAF9',
        marginLeft: 20,
        marginBottom: 15,
    },
    card: {
        width: 140,
        marginLeft: 20,
    },
    cover: {
        width: 140,
        height: 140,
        borderRadius: 12,
        marginBottom: 8,
    },
    songTitle: {
        color: '#FAFAF9',
        fontSize: 14,
        fontWeight: '600',
    },
    songSubtitle: {
        color: '#A8A29E',
        fontSize: 12,
        marginTop: 2,
    },
});
