import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../constants/colors";

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
};

export function PrimaryButton({
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
}: PrimaryButtonProps) {
  const indisponible = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={indisponible}
      style={({ pressed }) => [
        styles.button,
        pressed && !indisponible && styles.pressed,
        indisponible && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primaryText} />
      ) : (
        <>
          {icon ? (
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{icon}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.55,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#3A3B37",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    color: colors.primaryText,
    fontSize: 22,
    lineHeight: 25,
  },
  label: {
    color: colors.primaryText,
    fontSize: 15,
    fontWeight: "600",
  },
});
