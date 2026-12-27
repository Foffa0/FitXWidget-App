import { Pressable } from "react-native";
import { useRouter } from "expo-router";
import { AntDesign } from '@expo/vector-icons';
import { COLORS } from "../../constants";

const SettingsButton = () => {
    const router = useRouter();

    return (
        <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Einstellungen">
            <AntDesign name="setting" size={24} color={COLORS.white} />
        </Pressable>
    );
};

export default SettingsButton;
