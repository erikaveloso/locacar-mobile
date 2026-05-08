import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import CardItem from "../components/CardItem";
import FormInput from "../components/FormInput";
import { Funcionario } from "../types";

export default function Funcionarios() {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);

  const [matricula, setMatricula] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [salario, setSalario] = useState("");
  const [gerente, setGerente] = useState("");
  const [dependenteNome, setDependenteNome] = useState("");
  const [dependenteNascimento, setDependenteNascimento] = useState("");
  const [dependenteParentesco, setDependenteParentesco] = useState("");

  function cadastrar() {
    if (!matricula || !nome || !telefone || !dataNascimento || !salario) {
      Alert.alert(
        "Atenção",
        "Preencha matrícula, nome, telefone, nascimento e salário.",
      );
      return;
    }

    const novoFuncionario: Funcionario = {
      id: Date.now().toString(),
      matricula,
      nome,
      telefone,
      dataNascimento,
      salario,
      gerente,
      dependenteNome,
      dependenteNascimento,
      dependenteParentesco,
    };

    setFuncionarios([...funcionarios, novoFuncionario]);

    setMatricula("");
    setNome("");
    setTelefone("");
    setDataNascimento("");
    setSalario("");
    setGerente("");
    setDependenteNome("");
    setDependenteNascimento("");
    setDependenteParentesco("");

    Alert.alert("Sucesso", "Funcionário cadastrado com sucesso.");
  }

  function excluir(id: string) {
    setFuncionarios(
      funcionarios.filter((funcionario) => funcionario.id !== id),
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Funcionários</Text>

      <FormInput
        placeholder="Matrícula"
        value={matricula}
        onChangeText={setMatricula}
      />
      <FormInput placeholder="Nome" value={nome} onChangeText={setNome} />
      <FormInput
        placeholder="Telefone"
        value={telefone}
        onChangeText={setTelefone}
        keyboardType="phone-pad"
      />
      <FormInput
        placeholder="Data de nascimento"
        value={dataNascimento}
        onChangeText={setDataNascimento}
      />
      <FormInput
        placeholder="Salário"
        value={salario}
        onChangeText={setSalario}
        keyboardType="numeric"
      />
      <FormInput
        placeholder="Gerente responsável, se houver"
        value={gerente}
        onChangeText={setGerente}
      />

      <Text style={styles.section}>Dependente</Text>

      <FormInput
        placeholder="Nome do dependente"
        value={dependenteNome}
        onChangeText={setDependenteNome}
      />
      <FormInput
        placeholder="Nascimento do dependente"
        value={dependenteNascimento}
        onChangeText={setDependenteNascimento}
      />
      <FormInput
        placeholder="Grau de parentesco"
        value={dependenteParentesco}
        onChangeText={setDependenteParentesco}
      />

      <Pressable style={styles.button} onPress={cadastrar}>
        <Text style={styles.buttonText}>Cadastrar Funcionário</Text>
      </Pressable>

      <Text style={styles.listTitle}>Funcionários cadastrados</Text>

      {funcionarios.map((funcionario) => (
        <CardItem
          key={funcionario.id}
          title={funcionario.nome}
          subtitle={`Matrícula: ${funcionario.matricula} | Telefone: ${funcionario.telefone}`}
          details={`Gerente: ${funcionario.gerente || "Não informado"} | Dependente: ${funcionario.dependenteNome || "Nenhum"}`}
          onDelete={() => excluir(funcionario.id)}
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

  section: {
    fontSize: 18,
    fontWeight: "600",
    color: "#4B4B4B",
    marginTop: 14,
    marginBottom: 10,
  },

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginTop: 12,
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
    marginTop: 8,
  },
});
