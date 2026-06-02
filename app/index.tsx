import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

const logo = require("../assets/images/logo-locacar.png");

export default function Home() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image source={logo} style={styles.logo} />

        <Text style={styles.title}>LOCACAR Mobile</Text>

        <Text style={styles.subtitle}>
          Sistema de Controle de Locação de Veículos
        </Text>

        <View style={styles.menu}>
          <Pressable
            style={({ hovered, pressed }) => [
              styles.button,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/clientes")}
          >
            <Text style={styles.buttonText}>Clientes</Text>
          </Pressable>

          <Pressable
            style={({ hovered, pressed }) => [
              styles.button,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/veiculos")}
          >
            <Text style={styles.buttonText}>Veículos</Text>
          </Pressable>

          <Pressable
            style={({ hovered, pressed }) => [
              styles.button,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/funcionarios")}
          >
            <Text style={styles.buttonText}>Funcionários</Text>
          </Pressable>

          <Pressable
            style={({ hovered, pressed }) => [
              styles.button,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/locacoes")}
          >
            <Text style={styles.buttonText}>Locações</Text>
          </Pressable>

          <Pressable
            style={({ hovered, pressed }) => [
              styles.button,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/ocorrencias")}
          >
            <Text style={styles.buttonText}>Ocorrências</Text>
          </Pressable>
          <Pressable
            style={({ hovered, pressed }) => [
              styles.button,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/relatorios")}
          >
            <Text style={styles.buttonText}>Relatórios</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    width: "100%",
    maxWidth: 420,
    paddingHorizontal: 24,
  },

  logo: {
    width: "80%",
    height: 180,
    resizeMode: "contain",
    alignSelf: "center",
    marginBottom: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: -40,
    color: "#2D2D2D",
  },

  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#8A8A8A",
    marginTop: 8,
    marginBottom: 28,
  },

  menu: {
    width: "100%",
  },

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,

    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },
  buttonHover: {
    transform: [{ translateY: -3 }],
  },

  buttonPressed: {
    backgroundColor: "rgba(95, 95, 95, 0.40)",
    transform: [{ translateY: 0 }],
  },

  reportButton: {
    backgroundColor: "rgba(17, 16, 16, 0.32)",
    padding: 16,
    borderRadius: 16,
    marginTop: 6,

    borderWidth: 1,
    borderColor: "rgba(160, 160, 160, 0.18)",
  },

  buttonText: {
    color: "#2A2A2A",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
});
