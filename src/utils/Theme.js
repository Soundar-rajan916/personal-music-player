import { StyleSheet } from 'react-native';

export const Theme = {
    colors: {
        background: '#0A0A0A', // Pure Charcoal
        surface: 'rgba(28, 28, 28, 0.6)', // Dark Smoke Glass
        surfaceDark: 'rgba(15, 15, 15, 0.9)',
        primary: '#F59E0B', // Amber Glow
        secondary: '#D97706', // Burnt Orange
        accent: '#EF4444', // Magma Red
        text: '#FFFAFA',
        textMuted: '#71717A',
        border: 'rgba(255, 255, 255, 0.05)',
        glassHighlight: 'rgba(245, 158, 11, 0.1)',
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
    },
    borderRadius: {
        sm: 8,
        md: 12,
        lg: 20,
        full: 9999,
    },
    glassProps: {
        intensity: 40,
        tint: 'dark',
    }
};

export const GlobalStyles = StyleSheet.create({
    glassCard: {
        backgroundColor: Theme.colors.surface,
        borderRadius: Theme.borderRadius.md,
        borderWidth: 1,
        borderColor: Theme.colors.border,
        overflow: 'hidden',
    },
    headerText: {
        fontSize: 28,
        fontWeight: '900',
        color: Theme.colors.text,
        letterSpacing: -0.5,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Theme.colors.text,
        marginBottom: 16,
    }
});
