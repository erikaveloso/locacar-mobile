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
            style={styles.button}
            onPress={() => router.push("/clientes")}
          >
            <Text style={styles.buttonText}>Clientes</Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push("/veiculos")}
          >
            <Text style={styles.buttonText}>Veículos</Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push("/funcionarios")}
          >
            <Text style={styles.buttonText}>Funcionários</Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push("/locacoes")}
          >
            <Text style={styles.buttonText}>Locações</Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push("/ocorrencias")}
          >
            <Text style={styles.buttonText}>Ocorrências</Text>
          </Pressable>

          <Pressable
            style={styles.reportButton}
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
    backgroundColor: "#FFFFFF",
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
    color: "#111",
  },

  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    marginTop: 6,
    marginBottom: 28,
  },

  menu: {
    width: "100%",
  },

  button: {
    backgroundColor: "#3F3F3F",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },

  reportButton: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 14,
    marginTop: 6,
  },

  buttonText: {
    color: "#FFF",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
});
