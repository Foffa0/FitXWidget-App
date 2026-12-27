import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { COLORS, FONT, SIZES } from '../../constants';
import styles from '../../styles/settings.js';
import { deleteApiKey, getApiKey, isValidApiKey, saveApiKey } from '../../utils/api';

const Settings = () => {
    const router = useRouter();
    const [input, setInput] = useState('');
    const [hasKey, setHasKey] = useState(false);

    useEffect(() => {
        getApiKey().then((key) => setHasKey(Boolean(key)));
    }, []);

    const save = async () => {
        const key = input.trim();
        if (!isValidApiKey(key)) {
            Alert.alert('Ungültiger API-Schlüssel', 'Der Schlüssel darf nicht leer sein und keine Leerzeichen, Umlaute oder Sonderzeichen wie € enthalten.');
            return;
        }
        try {
            await saveApiKey(key);
            router.back();
        } catch {
            Alert.alert('Fehler', 'Der API-Schlüssel konnte nicht gespeichert werden.');
        }
    };

    const remove = async () => {
        try {
            await deleteApiKey();
            setHasKey(false);
        } catch {
            Alert.alert('Fehler', 'Der API-Schlüssel konnte nicht gelöscht werden.');
        }
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: COLORS.dark }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <Stack.Screen
                options={{
                    headerStyle: { backgroundColor: COLORS.dark },
                    headerTitle: 'Einstellungen',
                    headerTitleStyle: { fontFamily: FONT.bold, fontSize: SIZES.large, color: COLORS.white },
                    headerTintColor: COLORS.white,
                }}
            />
            <Text style={styles.label}>API-Schlüssel</Text>
            <Text style={styles.hint}>
                {hasKey ? 'Es ist ein Schlüssel gespeichert. Gib einen neuen ein, um ihn zu ersetzen.' : 'Es ist kein Schlüssel gespeichert.'}
            </Text>
            <TextInput
                value={input}
                onChangeText={setInput}
                onSubmitEditing={save}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                cursorColor={COLORS.primaryLight}
                placeholder="API-Schlüssel eingeben"
                placeholderTextColor={COLORS.grayedOut}
                style={styles.input}
            />
            <Pressable style={styles.button} onPress={save} accessibilityRole="button">
                <Text style={styles.buttonText}>Speichern</Text>
            </Pressable>
            {hasKey && (
                <Pressable style={[styles.button, styles.deleteButton]} onPress={remove} accessibilityRole="button">
                    <Text style={styles.buttonText}>Schlüssel löschen</Text>
                </Pressable>
            )}
        </ScrollView>
    );
};

export default Settings;
