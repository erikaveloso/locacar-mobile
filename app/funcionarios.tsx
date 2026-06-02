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
import { Dependente, Funcionario, FuncionarioComDependentes } from "../types";

function mascaraMatricula(texto: string): string {
  return texto.replace(/\D/g, "").slice(0, 8);
}

function mascaraTelefone(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function mascaraData(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function mascaraSalario(texto: string): string {
  const digits = texto.replace(/\D/g, "").slice(0, 10);
  if (!digits) return "";
  const num = Number(digits) / 100;
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function salarioParaNumero(valor: string): number {
  return Number(valor.replace(/\./g, "").replace(",", "."));
}

function dataValida(valor: string): boolean {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) return false;
  const [dia, mes, ano] = valor.split("/").map(Number);
  const d = new Date(ano, mes - 1, dia);
  return (
    d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia
  );
}

function telefoneValido(valor: string): boolean {
  return /^\(\d{2}\) \d{5}-\d{4}$/.test(valor);
}

export default function Funcionarios() {
  const [funcionarios, setFuncionarios] = useState<FuncionarioComDependentes[]>(
    [],
  );
  const [todosFuncionarios, setTodosFuncionarios] = useState<Funcionario[]>([]);
  const [matricula, setMatricula] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [salario, setSalario] = useState("");
  const [gerenteId, setGerenteId] = useState("");
  const [dependenteNome, setDependenteNome] = useState("");
  const [dependenteNascimento, setDependenteNascimento] = useState("");
  const [dependenteParentesco, setDependenteParentesco] = useState("");
  const [dependentes, setDependentes] = useState<
    Omit<Dependente, "id" | "funcionarioId">[]
  >([]);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      const [comDep, todos] = await Promise.all([
        funcionarioService.obterTodosFuncionariosComDependentes(),
        funcionarioService.obterTodosFuncionarios(),
      ]);
      setFuncionarios(comDep);
      setTodosFuncionarios(todos);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os funcionários.");
    }
  }

  function validar(): boolean {
    const novos: Record<string, string> = {};

    if (!matricula) novos.matricula = "Informe a matrícula.";

    if (!nome.trim()) novos.nome = "Informe o nome.";

    if (!telefone) {
      novos.telefone = "Informe o telefone.";
    } else if (!telefoneValido(telefone)) {
      novos.telefone = "Telefone inválido. Use (XX) XXXXX-XXXX.";
    }

    if (!dataNascimento) {
      novos.dataNascimento = "Informe a data de nascimento.";
    } else if (!dataValida(dataNascimento)) {
      novos.dataNascimento = "Data inválida. Use DD/MM/AAAA.";
    }

    if (!salario) {
      novos.salario = "Informe o salário.";
    } else if (salarioParaNumero(salario) <= 0) {
      novos.salario = "Salário deve ser maior que zero.";
    }

    const depParcial =
      dependenteNome || dependenteNascimento || dependenteParentesco;
    if (depParcial) {
      if (!dependenteNome.trim())
        novos.dependenteNome = "Informe o nome do dependente.";
      if (!dependenteNascimento) {
        novos.dependenteNascimento = "Informe o nascimento do dependente.";
      } else if (!dataValida(dependenteNascimento)) {
        novos.dependenteNascimento = "Data inválida. Use DD/MM/AAAA.";
      }
      if (!dependenteParentesco.trim())
        novos.dependenteParentesco = "Informe o grau de parentesco.";
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  }

  function limparErro(campo: string) {
    setErros((e) => ({ ...e, [campo]: "" }));
  }

  function adicionarDependente() {
    const novos: Record<string, string> = {};

    if (!dependenteNome.trim())
      novos.dependenteNome = "Informe o nome do dependente.";
    if (!dependenteNascimento) {
      novos.dependenteNascimento = "Informe o nascimento do dependente.";
    } else if (!dataValida(dependenteNascimento)) {
      novos.dependenteNascimento = "Data inválida. Use DD/MM/AAAA.";
    }
    if (!dependenteParentesco.trim())
      novos.dependenteParentesco = "Informe o grau de parentesco.";

    if (Object.keys(novos).length > 0) {
      setErros((e) => ({ ...e, ...novos }));
      return;
    }

    setDependentes((prev) => [
      ...prev,
      {
        nome: dependenteNome,
        dataNascimento: dependenteNascimento,
        grauParentesco: dependenteParentesco,
        criadoEm: new Date().toISOString().split("T")[0],
        atualizadoEm: new Date().toISOString().split("T")[0],
      },
    ]);

    setDependenteNome("");
    setDependenteNascimento("");
    setDependenteParentesco("");
    setErros((e) => ({
      ...e,
      dependenteNome: "",
      dependenteNascimento: "",
      dependenteParentesco: "",
    }));
  }

  async function cadastrar() {
    if (!validar()) return;

    try {
      const funcionario = await funcionarioService.criarFuncionario({
        matricula,
        nome,
        telefone,
        dataNascimento,
        salario,
        gerenteId: gerenteId || undefined,
      });

      const dependentesParaCriar = [...dependentes];

      if (dependenteNome && dependenteNascimento && dependenteParentesco) {
        dependentesParaCriar.push({
          nome: dependenteNome,
          dataNascimento: dependenteNascimento,
          grauParentesco: dependenteParentesco,
          criadoEm: new Date().toISOString().split("T")[0],
          atualizadoEm: new Date().toISOString().split("T")[0],
        });
      }

      await Promise.all(
        dependentesParaCriar.map((dep) =>
          funcionarioService.criarDependente(funcionario.id, dep),
        ),
      );

      await carregarDados();
      limpar();
      Alert.alert("Sucesso", "Funcionário cadastrado com sucesso.");
    } catch {
      Alert.alert("Erro", "Não foi possível cadastrar o funcionário.");
    }
  }

  function limpar() {
    setMatricula("");
    setNome("");
    setTelefone("");
    setDataNascimento("");
    setSalario("");
    setGerenteId("");
    setDependenteNome("");
    setDependenteNascimento("");
    setDependenteParentesco("");
    setDependentes([]);
    setErros({});
  }

  async function excluir(id: string) {
    try {
      await funcionarioService.deletarFuncionario(id);
      await carregarDados();
    } catch {
      Alert.alert("Erro", "Não foi possível excluir o funcionário.");
    }
  }

  const PARENTESCOS = [
    "Filho(a)",
    "Cônjuge",
    "Pai",
    "Mãe",
    "Irmão/Irmã",
    "Outro",
  ];

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Funcionários</Text>
      <Text style={styles.label}>Matrícula</Text>
      <TextInput
        style={[styles.input, erros.matricula ? styles.inputErro : null]}
        placeholder="Ex: 00123456"
        placeholderTextColor="#9CA3AF"
        value={matricula}
        onChangeText={(t) => {
          setMatricula(mascaraMatricula(t));
          limparErro("matricula");
        }}
        keyboardType="numeric"
        maxLength={8}
      />
      {erros.matricula ? (
        <Text style={styles.erro}>{erros.matricula}</Text>
      ) : null}
      <Text style={styles.label}>Nome completo</Text>
      <TextInput
        style={[styles.input, erros.nome ? styles.inputErro : null]}
        placeholder="Nome do funcionário"
        placeholderTextColor="#9CA3AF"
        value={nome}
        onChangeText={(t) => {
          setNome(t);
          limparErro("nome");
        }}
        autoCapitalize="words"
      />
      {erros.nome ? <Text style={styles.erro}>{erros.nome}</Text> : null}
      <Text style={styles.label}>Telefone</Text>
      <TextInput
        style={[styles.input, erros.telefone ? styles.inputErro : null]}
        placeholder="(XX) XXXXX-XXXX"
        placeholderTextColor="#9CA3AF"
        value={telefone}
        onChangeText={(t) => {
          setTelefone(mascaraTelefone(t));
          limparErro("telefone");
        }}
        keyboardType="phone-pad"
        maxLength={16}
      />
      {erros.telefone ? (
        <Text style={styles.erro}>{erros.telefone}</Text>
      ) : null}

      <Text style={styles.label}>Data de nascimento</Text>
      <TextInput
        style={[styles.input, erros.dataNascimento ? styles.inputErro : null]}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#9CA3AF"
        value={dataNascimento}
        onChangeText={(t) => {
          setDataNascimento(mascaraData(t));
          limparErro("dataNascimento");
        }}
        keyboardType="numeric"
        maxLength={10}
      />
      {erros.dataNascimento ? (
        <Text style={styles.erro}>{erros.dataNascimento}</Text>
      ) : null}

      <Text style={styles.label}>Salário (R$)</Text>
      <TextInput
        style={[styles.input, erros.salario ? styles.inputErro : null]}
        placeholder="0,00"
        placeholderTextColor="#9CA3AF"
        value={salario}
        onChangeText={(t) => {
          setSalario(mascaraSalario(t));
          limparErro("salario");
        }}
        keyboardType="numeric"
      />
      {erros.salario ? <Text style={styles.erro}>{erros.salario}</Text> : null}

      <Text style={styles.label}>
        Gerente <Text style={styles.opcional}>(opcional)</Text>
      </Text>
      {todosFuncionarios.length === 0 ? (
        <Text style={styles.semDados}>
          Nenhum funcionário disponível como gerente.
        </Text>
      ) : (
        <>
          <Pressable
            style={({ hovered, pressed }) => [
              styles.opcao,
              gerenteId === "" && styles.opcaoNenhum,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => setGerenteId("")}
          >
            <Text
              style={gerenteId === "" ? styles.textoNenhum : styles.textoOpcao}
            >
              Nenhum
            </Text>
          </Pressable>

          {todosFuncionarios.map((f) => (
            <Pressable
              key={f.id}
              style={({ hovered, pressed }) => [
                styles.opcao,
                gerenteId === f.id && styles.opcaoSelecionada,
                hovered && styles.buttonHover,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setGerenteId(f.id)}
            >
              <Text
                style={
                  gerenteId === f.id
                    ? styles.textoSelecionado
                    : styles.textoOpcao
                }
              >
                {f.nome} — Mat. {f.matricula}
              </Text>
            </Pressable>
          ))}
        </>
      )}

      <Text style={styles.secao}>
        Dependente <Text style={styles.opcional}>(opcional)</Text>
      </Text>
      <Text style={styles.hint}>
        Se preenchido, todos os campos abaixo são obrigatórios.
      </Text>

      <Text style={styles.label}>Nome do dependente</Text>
      <TextInput
        style={[styles.input, erros.dependenteNome ? styles.inputErro : null]}
        placeholder="Nome completo"
        placeholderTextColor="#9CA3AF"
        value={dependenteNome}
        onChangeText={(t) => {
          setDependenteNome(t);
          limparErro("dependenteNome");
        }}
        autoCapitalize="words"
      />
      {erros.dependenteNome ? (
        <Text style={styles.erro}>{erros.dependenteNome}</Text>
      ) : null}

      <Text style={styles.label}>Data de nascimento</Text>
      <TextInput
        style={[
          styles.input,
          erros.dependenteNascimento ? styles.inputErro : null,
        ]}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#9CA3AF"
        value={dependenteNascimento}
        onChangeText={(t) => {
          setDependenteNascimento(mascaraData(t));
          limparErro("dependenteNascimento");
        }}
        keyboardType="numeric"
        maxLength={10}
      />
      {erros.dependenteNascimento ? (
        <Text style={styles.erro}>{erros.dependenteNascimento}</Text>
      ) : null}

      <Text style={styles.label}>Grau de parentesco</Text>
      <View style={styles.gridRow}>
        {PARENTESCOS.map((p) => (
          <Pressable
            key={p}
            style={({ hovered, pressed }) => [
              styles.gridOpcao,
              dependenteParentesco === p && styles.opcaoSelecionada,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => {
              setDependenteParentesco(p);
              limparErro("dependenteParentesco");
            }}
          >
            <Text
              style={
                dependenteParentesco === p
                  ? styles.textoSelecionado
                  : styles.textoOpcao
              }
            >
              {p}
            </Text>
          </Pressable>
        ))}
      </View>
      {erros.dependenteParentesco ? (
        <Text style={styles.erro}>{erros.dependenteParentesco}</Text>
      ) : null}

      <Pressable
        style={({ hovered, pressed }) => [
          styles.button,
          hovered && styles.buttonHover,
          pressed && styles.buttonPressed,
        ]}
        onPress={adicionarDependente}
      >
        <Text style={styles.buttonText}>Adicionar dependente</Text>
      </Pressable>

      {dependentes.length > 0 ? (
        <View style={styles.dependenteLista}>
          <Text style={styles.subLabel}>Dependentes adicionados</Text>
          {dependentes.map((dep, index) => (
            <Text key={`${dep.nome}-${index}`} style={styles.dependenteItem}>
              {dep.nome} — {dep.grauParentesco} — {dep.dataNascimento}
            </Text>
          ))}
        </View>
      ) : null}

      <Pressable
        style={({ hovered, pressed }) => [
          styles.button,
          hovered && styles.buttonHover,
          pressed && styles.buttonPressed,
        ]}
        onPress={cadastrar}
      >
        <Text style={styles.buttonText}>Cadastrar Funcionário</Text>
      </Pressable>

      <Text style={styles.listTitle}>Funcionários cadastrados</Text>

      {funcionarios.length === 0 ? (
        <Text style={styles.semDados}>
          Nenhum funcionário cadastrado ainda.
        </Text>
      ) : (
        funcionarios.map((funcionario) => (
          <CardItem
            key={funcionario.id}
            title={funcionario.nome}
            subtitle={`Mat: ${funcionario.matricula} | Tel: ${funcionario.telefone}`}
            details={`Salário: R$ ${salarioParaNumero(funcionario.salario).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} | Gerente: ${funcionario.gerente?.nome ?? "Nenhum"} | Dependentes: ${funcionario.dependentes?.length ?? 0}`}
            onDelete={() => excluir(funcionario.id)}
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

  secao: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D2D2D",
    marginTop: 24,
    marginBottom: 4,
    borderTopWidth: 1,
    borderTopColor: "rgba(180,180,180,0.25)",
    paddingTop: 20,
  },

  hint: {
    fontSize: 12,
    color: "#9CA3AF",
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
  subLabel: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 8,
    marginBottom: 6,
  },
  dependenteLista: {
    backgroundColor: "rgba(15, 23, 42, 0.02)",
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
  dependenteItem: {
    color: "#374151",
    fontSize: 14,
    marginBottom: 4,
  },
  buttonHover: {
    transform: [{ translateY: -3 }],
  },

  buttonPressed: {
    backgroundColor: "rgba(95, 95, 95, 0.40)",
    transform: [{ translateY: 0 }],
  },

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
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
  gridOpcaoHover: {
    transform: [{ translateY: -2 }],
  },

  gridOpcaoPressed: {
    transform: [{ translateY: 0 }],
    opacity: 0.85,
  },
});
