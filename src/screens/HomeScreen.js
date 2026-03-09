import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fetchHomeData } from '../utils/api';
import { usePlayer } from '../utils/PlayerContext';
import { Theme, GlobalStyles } from '../utils/Theme';
import { Play } from 'lucide-react-native';

const { width } = Dimensions.get('window');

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

    const renderHero = () => {
        const featured = modules?.trending?.songs?.[0];
        if (!featured) return null;

        return (
            <View style={styles.heroContainer}>
                <Image source={{ uri: featured.image[2]?.url }} style={styles.heroImage} />
                <LinearGradient
                    colors={['transparent', 'rgba(2, 6, 23, 0.8)', Theme.colors.background]}
                    style={styles.heroGradient}
                />
                <View style={styles.heroContent}>
                    <Text style={styles.featuredLabel}>FEATURED ARTIST</Text>
                    <Text style={styles.heroTitle}>{featured.name}</Text>
                    <Text style={styles.heroSubtitle}>{featured.primaryArtists}</Text>
                    <TouchableOpacity
                        style={styles.heroPlayBtn}
                        onPress={() => playPlaylist(modules.trending.songs, 0)}
                    >
                        <Play color={Theme.colors.background} size={20} fill={Theme.colors.background} />
                        <Text style={styles.heroPlayText}>Play Now</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderSection = (categoryKey, isHighImpact = false) => {
        const category = modules?.[categoryKey];
        if (!category) return null;

        const items = category.songs || category.albums;
        const type = category.songs ? 'song' : 'album';
        const title = category.title;

        if (!items || items.length === 0) return null;

        return (
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={GlobalStyles.sectionTitle}>{title}</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('SectionDetail', { title, items, type })}>
                        <Text style={styles.seeAll}>SEE ALL</Text>
                    </TouchableOpacity>
                </View>
                <FlatList
                    data={items}
                    horizontal
                    keyExtractor={item => item.id}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity
                            style={[styles.card, isHighImpact && styles.highImpactCard]}
                            onPress={() => {
                                if (type === 'song') {
                                    playPlaylist(items, index);
                                } else {
                                    navigation.navigate('AlbumDetail', { albumId: item.id });
                                }
                            }}
                        >
                            <View style={styles.cardImageContainer}>
                                <Image source={{ uri: item.image[2]?.url || item.image[1]?.url }} style={styles.cover} />
                                <LinearGradient
                                    colors={['transparent', 'rgba(0,0,0,0.6)']}
                                    style={styles.cardGradient}
                                />
                                <View style={styles.cardPlayIcon}>
                                    {type === 'song' ? (
                                        <Play color="#fff" size={16} fill="#fff" />
                                    ) : (
                                        <ListMusic color="#fff" size={16} />
                                    )}
                                </View>
                            </View>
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
                <ActivityIndicator size="large" color={Theme.colors.primary} />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
            <FlatList
                ListHeaderComponent={renderHero}
                data={[1]}
                renderItem={() => (
                    <View style={{ paddingBottom: 150 }}>
                        {renderSection('trending', true)}
                        {renderSection('latestAlbums', true)}
                        {renderSection('anirudh')}
                        {renderSection('arrAlbums')}
                        {renderSection('love')}
                        {renderSection('raajaAlbums')}
                        {renderSection('arr')}
                        {renderSection('breakup')}
                        {renderSection('party')}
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
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Theme.colors.background
    },
    heroContainer: {
        width: width,
        height: 420,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    heroGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '100%',
    },
    heroContent: {
        position: 'absolute',
        bottom: 40,
        left: 20,
        right: 20,
    },
    featuredLabel: {
        color: Theme.colors.primary,
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 2,
        marginBottom: 8,
    },
    heroTitle: {
        color: Theme.colors.text,
        fontSize: 42,
        fontWeight: '900',
        marginBottom: 4,
        letterSpacing: -1,
    },
    heroSubtitle: {
        color: Theme.colors.textMuted,
        fontSize: 18,
        marginBottom: 24,
    },
    heroPlayBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 35,
        alignSelf: 'flex-start',
        elevation: 10, shadowColor: Theme.colors.primary, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10
    },
    heroPlayText: {
        color: Theme.colors.background,
        fontWeight: '900',
        marginLeft: 10,
        fontSize: 16,
        letterSpacing: 0.5
    },
    section: {
        marginTop: 35,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 25,
        marginBottom: 15,
    },
    seeAll: {
        color: Theme.colors.primary,
        fontSize: 13,
        fontWeight: '900',
        letterSpacing: 1,
    },
    card: {
        width: 150,
        marginLeft: 20,
    },
    highImpactCard: {
        width: 200,
    },
    cardImageContainer: {
        position: 'relative',
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 12,
        backgroundColor: Theme.colors.surface,
        aspectRatio: 1,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)'
    },
    cover: {
        width: '100%',
        height: '100%',
    },
    cardGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
    },
    cardPlayIcon: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5
    },
    songTitle: {
        color: Theme.colors.text,
        fontSize: 15,
        fontWeight: '800',
        paddingHorizontal: 4,
    },
    songSubtitle: {
        color: Theme.colors.textMuted,
        fontSize: 12,
        marginTop: 4,
        paddingHorizontal: 4,
    },
});
