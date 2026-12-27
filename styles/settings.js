import { StyleSheet } from "react-native";
import { COLORS, FONT, SIZES } from "../constants";

const styles = StyleSheet.create({
    container: {
        padding: SIZES.medium,
    },
    label: {
        color: COLORS.white,
        fontFamily: FONT.bold,
        fontSize: SIZES.medium,
    },
    hint: {
        color: COLORS.grayedOut,
        fontFamily: FONT.regular,
        fontSize: SIZES.small,
        marginTop: SIZES.xxSmall,
    },
    input: {
        height: 45,
        backgroundColor: COLORS.lighterDark,
        borderRadius: 5,
        color: COLORS.white,
        marginTop: SIZES.medium,
        paddingHorizontal: SIZES.xSmall,
    },
    button: {
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.small,
        marginTop: SIZES.medium,
        padding: SIZES.small,
    },
    deleteButton: {
        backgroundColor: COLORS.lightDark,
    },
    buttonText: {
        color: COLORS.white,
        fontFamily: FONT.bold,
        fontSize: SIZES.medium,
    },
});

export default styles;
