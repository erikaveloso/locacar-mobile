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
import * as funcionarioService from "../storage/services/funcionarioService";
import * as locacaoService from "../storage/services/locacaoService";
import * as ocorrenciaService from "../storage/services/ocorrenciaService";
import { Funcionario, Locacao, OcorrenciaLocacao } from "../types";

const TIPOS_OCORRENCIA = [
  { id: "colisao", descricao: "Colisão" },
  { id: "problema_mecanico", descricao: "Problema Mecânico" },
  { id: "pneu_furado", descricao: "Pneu Furado" },
  { id: "arranhado", descricao: "Arranhado / Amassado" },
  { id: "vidro_quebrado", descricao: "Vidro Quebrado" },
  { id: "outro", descricao: "Outro" },
];

export default function Ocorrencias() {
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaLocacao[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [locacaoId, setLocacaoId] = useState("");
  const [tipoOcorrenciaId, setTipoOcorrenciaId] = useState("");
  const [descricao, setDescricao] = useState("");
  const [intensidade, setIntensidade] = useState<number | null>(null);
  const [funcionarioAtendimentoId, setFuncionarioAtendimentoId] = useState("");

  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      const [ocors, locs, funcs] = await Promise.all([
        ocorrenciaService.obterTodasOcorrencias(),
        locacaoService.obterLocacoesAtivas(),
        funcionarioService.obterTodosFuncionarios(),
      ]);
      setOcorrencias(ocors);
      setLocacoes(locs);
      setFuncionarios(funcs);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os dados.");
    }
  }

  async function carregarOcorrencias() {
    try {
      const dados = await ocorrenciaService.obterTodasOcorrencias();
      setOcorrencias(dados);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar as ocorrências.");
    }
  }

  function validar(): boolean {
    const novos: Record<string, string> = {};

    if (!locacaoId) novos.locacao = "Selecione uma locação.";
    if (!tipoOcorrenciaId) novos.tipo = "Selecione o tipo de ocorrência.";
    if (!descricao.trim()) novos.descricao = "Informe uma descrição.";

    if (intensidade === null) {
      novos.intensidade = "Selecione a intensidade.";
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  }

  function limparErro(campo: string) {
    setErros((e) => ({ ...e, [campo]: "" }));
  }

  async function cadastrar() {
    if (!validar()) return;

    try {
      await ocorrenciaService.criarOcorrencia({
        locacaoId,
        tipoOcorrenciaId,
        descricao,
        intensidade: intensidade!,
        funcionarioAtendimentoId: funcionarioAtendimentoId || undefined,
      });

      await carregarOcorrencias();
      limpar();
      Alert.alert("Sucesso", "Ocorrência cadastrada com sucesso.");
    } catch (erro) {
      Alert.alert(
        "Erro",
        erro instanceof Error ? erro.message : "Não foi possível cadastrar a ocorrência."
      );
    }
  }

  function limpar() {
    setLocacaoId("");
    setTipoOcorrenciaId("");
    setDescricao("");
    setIntensidade(null);
    setFuncionarioAtendimentoId("");
    setErros({});
  }

  async function excluir(id: string) {
    try {
      await ocorrenciaService.deletarOcorrencia(id);
      await carregarOcorrencias();
      Alert.alert("Sucesso", "Ocorrência removida com sucesso.");
    } catch {
      Alert.alert("Erro", "Não foi possível excluir a ocorrência.");
    }
  }

  const getNomeLocacao = (id: string) => {
    const loc = locacoes.find((l) => l.id === id);
    return loc ? `Locação ${loc.numero}` : id;
  };

  const getNomeFuncionario = (id: string) =>
    funcionarios.find((f) => f.id === id)?.nome || id;

  const getNomeTipo = (id: string) =>
    TIPOS_OCORRENCIA.find((t) => t.id === id)?.descricao || id;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Ocorrências</Text>

      <Text style={styles.label}>Código Locação</Text>
      {locacoes.length === 0 ? (
        <Text style={styles.semDados}>Nenhuma locação ativa no momento.</Text>
      ) : (
        locacoes.map((item) => (
          <Pressable
            key={item.id}
            style={({ hovered, pressed }) => [
              styles.opcao,
              locacaoId === item.id && styles.opcaoSelecionada,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => { setLocacaoId(item.id); limparErro("locacao"); }}
          >
            <Text style={locacaoId === item.id ? styles.textoSelecionado : styles.textoOpcao}>
              {item.numero}
            </Text>
          </Pressable>
        ))
      )}
      {erros.locacao ? <Text style={styles.erro}>{erros.locacao}</Text> : null}

      <Text style={styles.label}>Tipo de Ocorrência</Text>
      <View style={styles.gridRow}>
        {TIPOS_OCORRENCIA.map((tipo) => (
          <Pressable
            key={tipo.id}
            style={({ hovered, pressed }) => [
              styles.gridOpcao,
              tipoOcorrenciaId === tipo.id && styles.opcaoSelecionada,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => { setTipoOcorrenciaId(tipo.id); limparErro("tipo"); }}
          >
            <Text
              style={
                tipoOcorrenciaId === tipo.id
                  ? styles.textoSelecionado
                  : styles.textoOpcao
              }
            >
              {tipo.descricao}
            </Text>
          </Pressable>
        ))}
      </View>
      {erros.tipo ? <Text style={styles.erro}>{erros.tipo}</Text> : null}

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={[
          styles.input,
          styles.inputMultiline,
          erros.descricao ? styles.inputErro : null,
        ]}
        placeholder="Descreva o ocorrido..."
        placeholderTextColor="#9CA3AF"
        value={descricao}
        onChangeText={(t) => { setDescricao(t); limparErro("descricao"); }}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />
      {erros.descricao ? <Text style={styles.erro}>{erros.descricao}</Text> : null}

      <Text style={styles.label}>Intensidade</Text>
      <Text style={styles.hint}>0 = mínima · 5 = máxima</Text>
      <View style={styles.intensidadeRow}>
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            style={({ hovered, pressed }) => [
              styles.intensidadeOpcao,
              intensidade === n && styles.intensidadeSelecionada,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => { setIntensidade(n); limparErro("intensidade"); }}
          >
            <Text
              style={
                intensidade === n
                  ? styles.textoSelecionado
                  : styles.textoOpcao
              }
            >
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
      {erros.intensidade ? <Text style={styles.erro}>{erros.intensidade}</Text> : null}

      <Text style={styles.label}>
        Funcionário de Atendimento{" "}
        <Text style={styles.opcional}>(opcional)</Text>
      </Text>
      {funcionarios.length === 0 ? (
        <Text style={styles.semDados}>Nenhum funcionário cadastrado.</Text>
      ) : (
        <>
          <Pressable
            style={({ hovered, pressed }) => [
              styles.opcao,
              funcionarioAtendimentoId === "" && styles.opcaoNenhum,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => setFuncionarioAtendimentoId("")}
          >
            <Text
              style={
                funcionarioAtendimentoId === ""
                  ? styles.textoNenhum
                  : styles.textoOpcao
              }
            >
              Nenhum
            </Text>
          </Pressable>

          {funcionarios.map((item) => (
            <Pressable
              key={item.id}
              style={({ hovered, pressed }) => [
                styles.opcao,
                funcionarioAtendimentoId === item.id && styles.opcaoSelecionada,
                hovered && styles.buttonHover,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setFuncionarioAtendimentoId(item.id)}
            >
              <Text
                style={
                  funcionarioAtendimentoId === item.id
                    ? styles.textoSelecionado
                    : styles.textoOpcao
                }
              >
                {item.nome} — Mat. {item.matricula}
              </Text>
            </Pressable>
          ))}
        </>
      )}

      <Pressable
        style={({ hovered, pressed }) => [
          styles.botao,
          hovered && styles.buttonHover,
          pressed && styles.buttonPressed,
        ]}
        onPress={cadastrar}
      >
        <Text style={styles.botaoTexto}>Cadastrar Ocorrência</Text>
      </Pressable>

      <Text style={styles.listTitle}>Ocorrências registradas</Text>

      {ocorrencias.length === 0 ? (
        <Text style={styles.semDados}>Nenhuma ocorrência registrada ainda.</Text>
      ) : (
        ocorrencias.map((ocorrencia) => (
          <CardItem
            key={ocorrencia.id}
            title={`${getNomeTipo(ocorrencia.tipoOcorrenciaId)} · Intensidade ${ocorrencia.intensidade}`}
            subtitle={`Locação: ${getNomeLocacao(ocorrencia.locacaoId)}`}
            details={`Funcionário: ${
              ocorrencia.funcionarioAtendimentoId
                ? getNomeFuncionario(ocorrencia.funcionarioAtendimentoId)
                : "Não informado"
            } | Data: ${ocorrencia.dataRegistro}${
              ocorrencia.descricao ? ` | ${ocorrencia.descricao}` : ""
            }`}
            onDelete={() => excluir(ocorrencia.id)}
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
    color: "#2D2D2D",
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
    marginTop: -6,
    marginBottom: 8,
  },

  opcional: {
    fontWeight: "400",
    color: "#9CA3AF",
    fontSize: 13,
  },

  semDados: {
    color: "#6B7280",
    fontStyle: "italic",
    marginBottom: 12,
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

  inputMultiline: {
    minHeight: 90,
  },

  inputErro: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239,68,68,0.05)",
  },

  erro: {
    color: "#EF4444",
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },

  opcao: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: "rgba(95, 95, 95, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
    marginBottom: 8,
  },

  opcaoSelecionada: {
    backgroundColor: "rgba(17, 16, 16, 0.32)",
    borderColor: "rgba(17, 16, 16, 0.50)",
  },

  opcaoNenhum: {
    backgroundColor: "rgba(107,114,128,0.12)",
    borderColor: "rgba(107,114,128,0.25)",
  },

  textoOpcao: {
    color: "#2A2A2A",
    fontSize: 14,
    fontWeight: "500",
  },

  textoSelecionado: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  textoNenhum: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "500",
    fontStyle: "italic",
  },

  gridRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
  },

  gridOpcao: {
    width: "47%",
    padding: 12,
    borderRadius: 14,
    backgroundColor: "rgba(95, 95, 95, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
    alignItems: "center",
  },

  intensidadeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },

  intensidadeOpcao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "rgba(95, 95, 95, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
    alignItems: "center",
  },

  intensidadeSelecionada: {
    backgroundColor: "rgba(17, 16, 16, 0.32)",
    borderColor: "rgba(17, 16, 16, 0.50)",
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

  listTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2D2D2D",
    marginBottom: 12,
  },
});
