import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  title: string;
  onPress: () => void;
  color?: string;
};

export default function MenuButton({
  title,
  onPress,
  color = "rgba(95, 95, 95, 0.22)",
}: Props) {
  return (
    <Pressable
      style={[styles.button, { backgroundColor: color }]}
      onPress={onPress}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,

    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  text: {
    color: "#2A2A2A",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 16,
    letterSpacing: 0.3,
  },
});
