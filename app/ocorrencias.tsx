import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import CardItem from "../components/CardItem";
import FormInput from "../components/FormInput";
import { Ocorrencia } from "../types";

export default function Ocorrencias() {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);

  const [locacao, setLocacao] = useState("");
  const [tipo, setTipo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [intensidade, setIntensidade] = useState("");
  const [funcionarioAtendimento, setFuncionarioAtendimento] = useState("");

  function cadastrar() {
    const intensidadeNumero = Number(intensidade);

    if (
      !locacao ||
      !tipo ||
      !descricao ||
      !intensidade ||
      !funcionarioAtendimento
    ) {
      Alert.alert("Atenção", "Preencha todos os campos da ocorrência.");
      return;
    }

    if (
      isNaN(intensidadeNumero) ||
      intensidadeNumero < 0 ||
      intensidadeNumero > 5
    ) {
      Alert.alert("Atenção", "A intensidade deve ser um número entre 0 e 5.");
      return;
    }

    const novaOcorrencia: Ocorrencia = {
      id: Date.now().toString(),
      locacao,
      tipo,
      descricao,
      intensidade: intensidadeNumero,
      funcionarioAtendimento,
    };

    setOcorrencias([...ocorrencias, novaOcorrencia]);

    setLocacao("");
    setTipo("");
    setDescricao("");
    setIntensidade("");
    setFuncionarioAtendimento("");

    Alert.alert("Sucesso", "Ocorrência cadastrada com sucesso.");
  }

  function excluir(id: string) {
    setOcorrencias(ocorrencias.filter((ocorrencia) => ocorrencia.id !== id));
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Ocorrências</Text>

      <FormInput
        placeholder="Número da locação"
        value={locacao}
        onChangeText={setLocacao}
      />
      <FormInput
        placeholder="Tipo da ocorrência"
        value={tipo}
        onChangeText={setTipo}
      />
      <FormInput
        placeholder="Descrição"
        value={descricao}
        onChangeText={setDescricao}
      />
      <FormInput
        placeholder="Intensidade de 0 a 5"
        value={intensidade}
        onChangeText={setIntensidade}
        keyboardType="numeric"
      />
      <FormInput
        placeholder="Funcionário responsável pelo atendimento"
        value={funcionarioAtendimento}
        onChangeText={setFuncionarioAtendimento}
      />

      <Pressable style={styles.button} onPress={cadastrar}>
        <Text style={styles.buttonText}>Cadastrar Ocorrência</Text>
      </Pressable>

      <Text style={styles.listTitle}>Ocorrências registradas</Text>

      {ocorrencias.map((ocorrencia) => (
        <CardItem
          key={ocorrencia.id}
          title={ocorrencia.tipo}
          subtitle={`Locação: ${ocorrencia.locacao} | Intensidade: ${ocorrencia.intensidade}`}
          details={`Funcionário: ${ocorrencia.funcionarioAtendimento} | Ocorrência: ${ocorrencia.descricao}`}
          onDelete={() => excluir(ocorrencia.id)}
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

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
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
