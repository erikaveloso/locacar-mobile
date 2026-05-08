import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CardItem from "../components/CardItem";
import FormInput from "../components/FormInput";
import { Locacao } from "../types";

export default function Locacoes() {
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);

  const [numero, setNumero] = useState("");
  const [cliente, setCliente] = useState("");
  const [veiculo, setVeiculo] = useState("");
  const [funcionario, setFuncionario] = useState("");
  const [dataLocacao, setDataLocacao] = useState("");
  const [dataDevolucao, setDataDevolucao] = useState("");
  const [status, setStatus] = useState<"Ativa" | "Finalizada">("Ativa");

  function cadastrar() {
    if (
      !numero ||
      !cliente ||
      !veiculo ||
      !funcionario ||
      !dataLocacao ||
      !dataDevolucao
    ) {
      Alert.alert("Atenção", "Preencha todos os campos da locação.");
      return;
    }

    const novaLocacao: Locacao = {
      id: Date.now().toString(),
      numero,
      cliente,
      veiculo,
      funcionario,
      dataLocacao,
      dataDevolucao,
      status,
    };

    setLocacoes([...locacoes, novaLocacao]);

    setNumero("");
    setCliente("");
    setVeiculo("");
    setFuncionario("");
    setDataLocacao("");
    setDataDevolucao("");
    setStatus("Ativa");

    Alert.alert("Sucesso", "Locação cadastrada com sucesso.");
  }

  function excluir(id: string) {
    setLocacoes(locacoes.filter((locacao) => locacao.id !== id));
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Locações</Text>

      <FormInput
        placeholder="Número da locação"
        value={numero}
        onChangeText={setNumero}
      />
      <FormInput
        placeholder="Cliente"
        value={cliente}
        onChangeText={setCliente}
      />
      <FormInput
        placeholder="Veículo"
        value={veiculo}
        onChangeText={setVeiculo}
      />
      <FormInput
        placeholder="Funcionário responsável"
        value={funcionario}
        onChangeText={setFuncionario}
      />
      <FormInput
        placeholder="Data da locação"
        value={dataLocacao}
        onChangeText={setDataLocacao}
      />
      <FormInput
        placeholder="Data da devolução"
        value={dataDevolucao}
        onChangeText={setDataDevolucao}
      />

      <Text style={styles.label}>Status</Text>

      <View style={styles.row}>
        {["Ativa", "Finalizada"].map((item) => (
          <Pressable
            key={item}
            style={[styles.option, status === item && styles.selected]}
            onPress={() => setStatus(item as "Ativa" | "Finalizada")}
          >
            <Text
              style={status === item ? styles.selectedText : styles.optionText}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.button} onPress={cadastrar}>
        <Text style={styles.buttonText}>Cadastrar Locação</Text>
      </Pressable>

      <Text style={styles.listTitle}>Locações cadastradas</Text>

      {locacoes.map((locacao) => (
        <CardItem
          key={locacao.id}
          title={`Locação nº ${locacao.numero}`}
          subtitle={`Cliente: ${locacao.cliente} | Veículo: ${locacao.veiculo}`}
          details={`Funcionário: ${locacao.funcionario} | Status: ${locacao.status}`}
          onDelete={() => excluir(locacao.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#FFFFFF",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
    color: "#2D2D2D",
  },

  label: {
    fontWeight: "600",
    fontSize: 15,
    color: "#4B4B4B",
    marginBottom: 8,
  },

  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  option: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "rgba(95, 95, 95, 0.14)",

    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  selected: {
    backgroundColor: "rgba(17, 16, 16, 0.32)",
  },

  optionText: {
    textAlign: "center",
    color: "#2A2A2A",
    fontSize: 15,
    fontWeight: "500",
  },

  selectedText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
    marginBottom: 24,

    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  buttonText: {
    color: "#2A2A2A",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  listTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2D2D2D",
    marginBottom: 12,
  },
});
