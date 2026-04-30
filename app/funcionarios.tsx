import { StyleSheet, Text, View } from "react-native";

export default function Funcionarios() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tela de Funcionários</Text>
      <Text>Cadastro e listagem de funcionários será implementado aqui.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold" },
});
