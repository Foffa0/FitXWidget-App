import { Alert, View, Text, Dimensions, Pressable, Image } from "react-native";
import { COLORS, icons } from "../../constants";
import { AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { registerStudio } from '../../utils/api';

import styles from '../../styles/search.js';

const nameKey = 'fitx-name';
const magiclineKey = 'fitx-magicline-id';

const storeData = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (e) {
      alert(`Error saving fitx ${e}`);
    }
    
};

const sendData = async (name, magiclineId) => {
    const errorMessage = await registerStudio(name, magiclineId);
    if (errorMessage) {
        Alert.alert('Studio konnte nicht hinzugefügt werden', errorMessage);
    }
}
const StudioCard = (item) => {
    const router = useRouter();

    return (
        <Pressable style={styles.listItem} onPress={() => {
            storeData(nameKey, item.item.name);
            storeData(magiclineKey, String(item.item.magiclineId));
            sendData(item.item.name, item.item.magiclineId);
            router.navigate('/');
        }}>
            <Text style={styles.listItem_text}>{item.item.name}</Text>
            <AntDesign name="right" size={24} color={COLORS.lightWhite}/>
        </Pressable>
    );
};

export default StudioCard;