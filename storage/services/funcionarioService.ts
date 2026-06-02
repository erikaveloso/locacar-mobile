import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Funcionario,
  Dependente,
  FuncionarioComDependentes,
} from "@/types";
import { v4 as uuidv4 } from "uuid";

const FUNCIONARIOS_KEY = "@locacar_funcionarios";
const DEPENDENTES_KEY = "@locacar_dependentes";

const gerarId = () => uuidv4();

const obterDataAtual = () => new Date().toISOString();

export async function criarFuncionario(
  dados: Omit<Funcionario, "id" | "criadoEm" | "atualizadoEm">
): Promise<Funcionario> {
  try {
    const funcionarios = await obterTodosFuncionarios();

    const novoFuncionario: Funcionario = {
      id: gerarId(),
      ...dados,
      criadoEm: obterDataAtual(),
      atualizadoEm: obterDataAtual(),
    };

    funcionarios.push(novoFuncionario);

    await AsyncStorage.setItem(
      FUNCIONARIOS_KEY,
      JSON.stringify(funcionarios)
    );

    return novoFuncionario;
  } catch (erro) {
    console.error("Erro ao criar funcionário:", erro);
    throw erro;
  }
}

export async function obterFuncionarioPorId(
  id: string
): Promise<FuncionarioComDependentes | null> {
  try {
    const funcionarios = await obterTodosFuncionarios();

    const funcionario = funcionarios.find((f) => f.id === id);

    if (!funcionario) return null;

    const dependentes = await obterDependentesPorFuncionario(id);

    const gerente = funcionario.gerenteId
      ? funcionarios.find((f) => f.id === funcionario.gerenteId)
      : undefined;

    return {
      ...funcionario,
      dependentes,
      gerente,
    };
  } catch (erro) {
    console.error("Erro ao obter funcionário:", erro);
    throw erro;
  }
}

export async function obterTodosFuncionarios(): Promise<Funcionario[]> {
  try {
    const dados = await AsyncStorage.getItem(FUNCIONARIOS_KEY);

    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error("Erro ao obter funcionários:", erro);
    throw erro;
  }
}

export async function obterTodosFuncionariosComDependentes(): Promise<
  FuncionarioComDependentes[]
> {
  try {
    const funcionarios = await obterTodosFuncionarios();
    const dependentes = await obterTodosDependentes();

    return funcionarios.map((funcionario) => ({
      ...funcionario,
      dependentes: dependentes.filter(
        (d) => d.funcionarioId === funcionario.id
      ),
      gerente: funcionarios.find(
        (f) => f.id === funcionario.gerenteId
      ),
    }));
  } catch (erro) {
    console.error("Erro ao obter funcionários completos:", erro);
    throw erro;
  }
}

export async function atualizarFuncionario(
  id: string,
  dados: Partial<Omit<Funcionario, "id" | "criadoEm">>
): Promise<Funcionario> {
  try {
    const funcionarios = await obterTodosFuncionarios();

    const indice = funcionarios.findIndex((f) => f.id === id);

    if (indice === -1) {
      throw new Error(`Funcionário com ID ${id} não encontrado`);
    }

    const funcionarioAtualizado: Funcionario = {
      ...funcionarios[indice],
      ...dados,
      atualizadoEm: obterDataAtual(),
    };

    funcionarios[indice] = funcionarioAtualizado;

    await AsyncStorage.setItem(
      FUNCIONARIOS_KEY,
      JSON.stringify(funcionarios)
    );

    return funcionarioAtualizado;
  } catch (erro) {
    console.error("Erro ao atualizar funcionário:", erro);
    throw erro;
  }
}

export async function deletarFuncionario(
  id: string
): Promise<void> {
  try {
    const funcionarios = await obterTodosFuncionarios();

    const funcionariosFiltrados = funcionarios.filter(
      (f) => f.id !== id
    );

    await AsyncStorage.setItem(
      FUNCIONARIOS_KEY,
      JSON.stringify(funcionariosFiltrados)
    );

    await deletarDependentesPorFuncionario(id);
  } catch (erro) {
    console.error("Erro ao deletar funcionário:", erro);
    throw erro;
  }
}

export async function buscarFuncionariosPorNome(
  nome: string
): Promise<Funcionario[]> {
  try {
    const funcionarios = await obterTodosFuncionarios();

    return funcionarios.filter((f) =>
      f.nome.toLowerCase().includes(nome.toLowerCase())
    );
  } catch (erro) {
    console.error("Erro ao buscar funcionários:", erro);
    throw erro;
  }
}

export async function obterFuncionarioPorMatricula(
  matricula: string
): Promise<Funcionario | null> {
  try {
    const funcionarios = await obterTodosFuncionarios();

    return (
      funcionarios.find((f) => f.matricula === matricula) ||
      null
    );
  } catch (erro) {
    console.error("Erro ao buscar matrícula:", erro);
    throw erro;
  }
}

export async function criarDependente(
  funcionarioId: string,
  dados: Omit<Dependente, "id" | "funcionarioId">
): Promise<Dependente> {
  try {
    const dependentes = await obterTodosDependentes();

    const novoDependente: Dependente = {
      id: gerarId(),
      funcionarioId,
      ...dados,
    };

    dependentes.push(novoDependente);

    await AsyncStorage.setItem(
      DEPENDENTES_KEY,
      JSON.stringify(dependentes)
    );

    return novoDependente;
  } catch (erro) {
    console.error("Erro ao criar dependente:", erro);
    throw erro;
  }
}

export async function obterDependentesPorFuncionario(
  funcionarioId: string
): Promise<Dependente[]> {
  try {
    const dependentes = await obterTodosDependentes();

    return dependentes.filter(
      (d) => d.funcionarioId === funcionarioId
    );
  } catch (erro) {
    console.error("Erro ao obter dependentes:", erro);
    throw erro;
  }
}

export async function obterTodosDependentes(): Promise<
  Dependente[]
> {
  try {
    const dados = await AsyncStorage.getItem(
      DEPENDENTES_KEY
    );

    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error("Erro ao obter dependentes:", erro);
    throw erro;
  }
}

export async function atualizarDependente(
  id: string,
  dados: Partial<Omit<Dependente, "id" | "funcionarioId">>
): Promise<Dependente> {
  try {
    const dependentes = await obterTodosDependentes();

    const indice = dependentes.findIndex(
      (d) => d.id === id
    );

    if (indice === -1) {
      throw new Error("Dependente não encontrado");
    }

    const dependenteAtualizado: Dependente = {
      ...dependentes[indice],
      ...dados,
    };

    dependentes[indice] = dependenteAtualizado;

    await AsyncStorage.setItem(
      DEPENDENTES_KEY,
      JSON.stringify(dependentes)
    );

    return dependenteAtualizado;
  } catch (erro) {
    console.error("Erro ao atualizar dependente:", erro);
    throw erro;
  }
}

export async function deletarDependente(
  id: string
): Promise<void> {
  try {
    const dependentes = await obterTodosDependentes();

    const filtrados = dependentes.filter(
      (d) => d.id !== id
    );

    await AsyncStorage.setItem(
      DEPENDENTES_KEY,
      JSON.stringify(filtrados)
    );
  } catch (erro) {
    console.error("Erro ao deletar dependente:", erro);
    throw erro;
  }
}

export async function deletarDependentesPorFuncionario(
  funcionarioId: string
): Promise<void> {
  try {
    const dependentes = await obterTodosDependentes();

    const filtrados = dependentes.filter(
      (d) => d.funcionarioId !== funcionarioId
    );

    await AsyncStorage.setItem(
      DEPENDENTES_KEY,
      JSON.stringify(filtrados)
    );
  } catch (erro) {
    console.error("Erro ao deletar dependentes:", erro);
    throw erro;
  }
}

export async function limparTodosFuncionarios(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FUNCIONARIOS_KEY);
    await AsyncStorage.removeItem(DEPENDENTES_KEY);
  } catch (erro) {
    console.error("Erro ao limpar funcionários:", erro);
    throw erro;
  }
}