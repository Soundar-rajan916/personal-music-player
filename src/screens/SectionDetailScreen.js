import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Dimensions } from 'react-native';
import { ChevronLeft, Play } from 'lucide-react-native';
import { usePlayer } from '../utils/PlayerContext';
import { Theme, GlobalStyles } from '../utils/Theme';

const { width } = Dimensions.get('window');

export default function SectionDetailScreen({ route, navigation }) {
    const { title, items, type } = route.params;
    const { playPlaylist } = usePlayer();

    // Determine grid columns
    const numColumns = type === 'album' ? 2 : 1;

    const renderItem = ({ item, index }) => {
        if (type === 'album') {
            return (
                <TouchableOpacity
                    style={styles.albumGridItem}
                    onPress={() => navigation.navigate('AlbumDetail', { albumId: item.id })}
                >
                    <Image source={{ uri: item.image[2]?.url || item.image[1]?.url }} style={styles.albumGridImage} />
                    <Text style={styles.albumGridName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.albumGridArtist} numberOfLines={1}>{item.primaryArtists}</Text>
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity
                style={styles.trackRow}
                onPress={() => playPlaylist(items, index)}
            >
                <Image source={{ uri: item.image[1]?.url || item.image[0]?.url }} style={styles.trackImage} />
                <View style={styles.trackInfo}>
                    <Text style={styles.trackName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.trackArtist} numberOfLines={1}>{item.primaryArtists}</Text>
                </View>
                <View style={styles.playCircle}>
                    <Play color="#fff" size={14} fill="#fff" />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
            <View style={styles.topBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ChevronLeft color={Theme.colors.text} size={28} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{title}</Text>
                <View style={{ width: 44 }} />
            </View>

            <FlatList
                data={items}
                keyExtractor={item => item.id}
                numColumns={numColumns}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 50, paddingHorizontal: 15, marginBottom: 20 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: Theme.colors.text, fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
    trackRow: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 12, borderRadius: 16, marginBottom: 12,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)'
    },
    trackImage: { width: 56, height: 56, borderRadius: 12 },
    trackInfo: { flex: 1, marginLeft: 16 },
    trackName: { color: Theme.colors.text, fontSize: 16, fontWeight: '700' },
    trackArtist: { color: Theme.colors.textMuted, fontSize: 13, marginTop: 4 },
    playCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: Theme.colors.primary, justifyContent: 'center', alignItems: 'center' },
    albumGridItem: { flex: 0.5, margin: 10 },
    albumGridImage: { width: '100%', aspectRatio: 1, borderRadius: 16 },
    albumGridName: { color: Theme.colors.text, fontSize: 15, fontWeight: '700', marginTop: 10 },
    albumGridArtist: { color: Theme.colors.textMuted, fontSize: 12, marginTop: 2 }
});
