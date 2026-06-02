import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  subtitle: string;
  details?: string;
  onDelete?: () => void;
  onAction?: () => void;
  actionLabel?: string;
};

export default function CardItem({
  title,
  subtitle,
  details,
  onDelete,
  onAction,
  actionLabel,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      {details ? <Text style={styles.details}>{details}</Text> : null}

      {onAction ? (
        <Pressable
          style={({ hovered, pressed }) => [
            styles.actionButton,
            hovered && styles.buttonHover,
            pressed && styles.buttonPressed,
          ]}
          onPress={onAction}
        >
          <Text style={styles.actionText}>{actionLabel ?? "Ação"}</Text>
        </Pressable>
      ) : null}

      {onDelete ? (
        <Pressable
          style={({ hovered, pressed }) => [
            styles.deleteButton,
            hovered && styles.buttonHover,
            pressed && styles.buttonPressed,
          ]}
          onPress={onDelete}
        >
          <Text style={styles.deleteText}>Excluir</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111827",
  },
  subtitle: {
    color: "#374151",
    marginTop: 4,
  },
  details: {
    color: "#6B7280",
    marginTop: 6,
  },
  deleteButton: {
    backgroundColor: "#DC2626",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  deleteText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "bold",
  },
  actionButton: {
    backgroundColor: "#2563EB",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  actionText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "bold",
  },
  buttonHover: {
    transform: [{ translateY: -3 }],
  },

  buttonPressed: {
    backgroundColor: "rgba(95, 95, 95, 0.40)",
    transform: [{ translateY: 0 }],
  },
});
