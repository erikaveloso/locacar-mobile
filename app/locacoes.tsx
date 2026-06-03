import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import CardItem from "../components/CardItem";
import SearchableDropdown from "../components/SearchableDropdown";
import * as clienteService from "../storage/services/clienteService";
import * as funcionarioService from "../storage/services/funcionarioService";
import * as locacaoService from "../storage/services/locacaoService";
import * as veiculoService from "../storage/services/veiculoService";
import { Cliente, Funcionario, Locacao, Veiculo } from "../types";

function mascaraData(texto: string): string {
  const digits = texto.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function mascaraNumeroLocacao(texto: string): string {
  const semPrefixo = texto.replace(/^LOC-?/i, "");
  const digits = semPrefixo.replace(/\D/g, "").slice(0, 5);
  return digits.length > 0 ? `LOC-${digits}` : "";
}

function dataValida(valor: string): boolean {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) return false;
  const [dia, mes, ano] = valor.split("/").map(Number);
  const d = new Date(ano, mes - 1, dia);
  return (
    d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia
  );
}

function numeroLocacaoValido(valor: string): boolean {
  return /^LOC-\d{5}$/.test(valor);
}

export default function Locacoes() {
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [clienteId, setClienteId] = useState("");
  const [veiculoId, setVeiculoId] = useState("");
  const [funcionarioId, setFuncionarioId] = useState("");
  const [numero, setNumero] = useState("");
  const [dataLocacao, setDataLocacao] = useState("");
  const [dataDevolucao, setDataDevolucao] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    carregarLocacoes();
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      const [cls, veics, funcs] = await Promise.all([
        clienteService.obterTodosClientes(),
        veiculoService.obterTodosVeiculos(),
        funcionarioService.obterTodosFuncionarios(),
      ]);
      setClientes(cls);
      setVeiculos(veics);
      setFuncionarios(funcs);
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível carregar clientes, veículos e funcionários.",
      );
    }
  }

  async function carregarLocacoes() {
    try {
      const dados = await locacaoService.obterTodasLocacoes();
      setLocacoes(dados);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar as locações.");
    }
  }

  function validar(): boolean {
    const novosErros: Record<string, string> = {};

    if (!numeroLocacaoValido(numero)) {
      novosErros.numero =
        numero.length === 0
          ? "Informe o número da locação."
          : "O número deve ter o formato LOC-XXXXX (5 dígitos). Digitar apenas os dígitos.";
    }

    if (!clienteId) novosErros.cliente = "Selecione um cliente.";
    if (!veiculoId) novosErros.veiculo = "Selecione um veículo.";
    if (!funcionarioId) novosErros.funcionario = "Selecione um funcionário.";

    if (!dataLocacao) {
      novosErros.dataLocacao = "Informe a data da locação.";
    } else if (!dataValida(dataLocacao)) {
      novosErros.dataLocacao = "Data inválida. Use DD/MM/AAAA.";
    }

    if (!dataDevolucao) {
      novosErros.dataDevolucao = "Informe a data de devolução.";
    } else if (!dataValida(dataDevolucao)) {
      novosErros.dataDevolucao = "Data inválida. Use DD/MM/AAAA.";
    }

    if (dataValida(dataLocacao) && dataValida(dataDevolucao)) {
      const [dL, mL, aL] = dataLocacao.split("/").map(Number);
      const [dD, mD, aD] = dataDevolucao.split("/").map(Number);
      const loc = new Date(aL, mL - 1, dL);
      const dev = new Date(aD, mD - 1, dD);
      if (dev < loc) {
        novosErros.dataDevolucao = "Devolução não pode ser anterior à locação.";
      }
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function finalizar(id: string) {
    try {
      await locacaoService.finalizarLocacao(id);
      await carregarLocacoes();
      Alert.alert("Sucesso", "Locação finalizada e veículo liberado.");
    } catch {
      Alert.alert("Erro", "Não foi possível finalizar a locação.");
    }
  }

  async function cadastrar() {
    if (!validar()) return;

    try {
      await locacaoService.criarLocacao({
        numero,
        clienteId,
        veiculoId,
        funcionarioId,
        dataLocacao,
        dataDevolucao,
      });

      await carregarLocacoes();
      limparFormulario();
      Alert.alert("Sucesso", "Locação cadastrada com sucesso.");
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Erro ao cadastrar locação.",
      );
    }
  }

  function limparFormulario() {
    setNumero("");
    setClienteId("");
    setVeiculoId("");
    setFuncionarioId("");
    setDataLocacao("");
    setDataDevolucao("");
    setErros({});
  }

  async function excluir(id: string) {
    try {
      await locacaoService.deletarLocacao(id);
      await carregarLocacoes();
      Alert.alert("Sucesso", "Locação removida com sucesso.");
    } catch {
      Alert.alert("Erro", "Não foi possível excluir a locação.");
    }
  }

  const getNome = (lista: { id: string; nome: string }[], id: string) =>
    lista.find((i) => i.id === id)?.nome || id;

  const veiculosDisponiveis = veiculos.filter((v) => v.status === "Disponível");

    const dadosClientes = clientes.map((item) => ({
    label: `${item.nome} — RG: ${item.rg}`,
    value: item.id,
  }));

  const dadosVeiculos = veiculosDisponiveis.map((item) => ({
    label: `${item.nome} — ${item.placa}`,
    value: item.id,
  }));

  const dadosFuncionarios = funcionarios.map((item) => ({
    label: `${item.nome} — Matrícula: ${item.matricula}`,
    value: item.id,
  }));

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Locações</Text>

      <Text style={styles.label}>Número da locação</Text>
      <TextInput
        style={[styles.input, erros.numero ? styles.inputErro : null]}
        placeholder="LOC-00000"
        placeholderTextColor="#9CA3AF"
        value={numero}
        onChangeText={(t) => {
          setNumero(mascaraNumeroLocacao(t));
          if (erros.numero) setErros((e) => ({ ...e, numero: "" }));
        }}
        keyboardType="default"
        maxLength={9}
        autoCapitalize="characters"
      />
      {erros.numero ? <Text style={styles.erro}>{erros.numero}</Text> : null}
      <Text style={styles.hint}>
        Formato: LOC-XXXXX (5 dígitos). Inserir apenas os dígitos.
      </Text>

    
      <Text style={styles.label}>Cliente</Text>
      {clientes.length === 0 ? (
        <Text style={styles.semDados}>Nenhum cliente cadastrado.</Text>
      ) : (
        <View style={erros.cliente ? styles.dropdownErroContainer : null}>
          <SearchableDropdown
            data={dadosClientes}
            value={clienteId}
            placeholder="Selecione um cliente..."
            onChange={(id) => {
              setClienteId(id);
              if (erros.cliente) setErros((e) => ({ ...e, cliente: "" }));
            }}
          />
        </View>
      )}
      {erros.cliente ? <Text style={styles.erro}>{erros.cliente}</Text> : null}

      
      <Text style={styles.label}>Veículo</Text>
      {veiculosDisponiveis.length === 0 ? (
        <Text style={styles.semDados}>
          Nenhum veículo disponível no momento.
        </Text>
      ) : (
        <View style={erros.veiculo ? styles.dropdownErroContainer : null}>
          <SearchableDropdown
            data={dadosVeiculos}
            value={veiculoId}
            placeholder="Selecione um veículo..."
            onChange={(id) => {
              setVeiculoId(id);
              if (erros.veiculo) setErros((e) => ({ ...e, veiculo: "" }));
            }}
          />
        </View>
      )}
      {erros.veiculo ? <Text style={styles.erro}>{erros.veiculo}</Text> : null}

     
      <Text style={styles.label}>Funcionário responsável</Text>
      {funcionarios.length === 0 ? (
        <Text style={styles.semDados}>Nenhum funcionário cadastrado.</Text>
      ) : (
        <View style={erros.funcionario ? styles.dropdownErroContainer : null}>
          <SearchableDropdown
            data={dadosFuncionarios}
            value={funcionarioId}
            placeholder="Selecione um funcionário..."
            onChange={(id) => {
              setFuncionarioId(id);
              if (erros.funcionario)
                setErros((e) => ({ ...e, funcionario: "" }));
            }}
          />
        </View>
      )}
      {erros.funcionario ? (
        <Text style={styles.erro}>{erros.funcionario}</Text>
      ) : null}

      <Text style={styles.label}>Data da locação</Text>
      <TextInput
        style={[styles.input, erros.dataLocacao ? styles.inputErro : null]}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#9CA3AF"
        value={dataLocacao}
        onChangeText={(t) => {
          setDataLocacao(mascaraData(t));
          if (erros.dataLocacao) setErros((e) => ({ ...e, dataLocacao: "" }));
        }}
        keyboardType="numeric"
        maxLength={10}
      />
      {erros.dataLocacao ? (
        <Text style={styles.erro}>{erros.dataLocacao}</Text>
      ) : null}

      <Text style={styles.label}>Data de devolução</Text>
      <TextInput
        style={[styles.input, erros.dataDevolucao ? styles.inputErro : null]}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#9CA3AF"
        value={dataDevolucao}
        onChangeText={(t) => {
          setDataDevolucao(mascaraData(t));
          if (erros.dataDevolucao)
            setErros((e) => ({ ...e, dataDevolucao: "" }));
        }}
        keyboardType="numeric"
        maxLength={10}
      />
      {erros.dataDevolucao ? (
        <Text style={styles.erro}>{erros.dataDevolucao}</Text>
      ) : null}

      <Pressable
        style={({ hovered, pressed }) => [
          styles.botao,
          hovered && styles.buttonHover,
          pressed && styles.buttonPressed,
        ]}
        onPress={cadastrar}
      >
        <Text style={styles.botaoTexto}>Cadastrar Locação</Text>
      </Pressable>

      <Text style={styles.tituloLista}>Locações cadastradas</Text>

      {locacoes.length === 0 ? (
      <Text style={styles.semDados}>Nenhuma locação cadastrada ainda.</Text>
) : (
  locacoes.map((locacao) => (
    <CardItem
      key={locacao.id}
      title={`Locação ${locacao.numero}`}
      subtitle={`Cliente: ${getNome(clientes, locacao.clienteId)} | Veículo: ${getNome(veiculos, locacao.veiculoId)}`}
      details={`Funcionário: ${getNome(funcionarios, locacao.funcionarioId)} | Status: ${locacao.status}`}
      onDelete={() => excluir(locacao.id)}
      onAction={
        locacao.status === "Ativa"
          ? () => finalizar(locacao.id)
          : undefined
      }
      actionLabel={locacao.status === "Ativa" ? "Finalizar" : undefined}
    />
  ))
)}

      <View style={{ height: 40 }} />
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
    color: "#FF3D03",
  },

  label: {
    fontWeight: "600",
    fontSize: 15,
    color: "#4B4B4B",
    marginTop: 12,
    marginBottom: 8,
  },

  hint: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 4,
    marginTop: -4,
  },

  semDados: {
    color: "#6B7280",
    marginBottom: 12,
    fontStyle: "italic",
  },

  input: {
    backgroundColor: "rgba(95, 95, 95, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.30)",
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: "#2A2A2A",
    marginBottom: 4,
  },

  inputErro: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239,68,68,0.05)",
  },

   dropdownErroContainer: {
    borderWidth: 1,
    borderColor: "#EF4444",
    borderRadius: 14,
    backgroundColor: "rgba(239,68,68,0.05)",
  },

  erro: {
    color: "#EF4444",
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 4,
  },

  botao: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
    marginBottom: 24,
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

  botaoTexto: {
    color: "#2A2A2A",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  tituloLista: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF3D03",
    marginBottom: 12,
  },
});