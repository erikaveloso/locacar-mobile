import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  OcorrenciaLocacao
} from "@/types";
import { v4 as uuidv4 } from "uuid";

const OCORRENCIAS_KEY =
  "@locacar_ocorrencias";

const gerarId = () => uuidv4();

const obterDataAtual = () =>
  new Date().toISOString().split("T")[0];

export async function criarOcorrencia(
  dados: Omit<
    OcorrenciaLocacao,
    "id" | "dataRegistro"
  >
): Promise<OcorrenciaLocacao> {
  if (
    dados.intensidade < 0 ||
    dados.intensidade > 5
  ) {
    throw new Error(
      "A intensidade deve estar entre 0 e 5"
    );
  }

  const ocorrencias =
    await obterTodasOcorrencias();

  const novaOcorrencia: OcorrenciaLocacao = {
    id: gerarId(),
    ...dados,
    dataRegistro: obterDataAtual(),
  };

  ocorrencias.push(novaOcorrencia);

  await AsyncStorage.setItem(
    OCORRENCIAS_KEY,
    JSON.stringify(ocorrencias)
  );

  return novaOcorrencia;
}

export async function obterTodasOcorrencias(): Promise<
  OcorrenciaLocacao[]
> {
  const dados = await AsyncStorage.getItem(
    OCORRENCIAS_KEY
  );

  return dados ? JSON.parse(dados) : [];
}

export async function obterOcorrenciasPorLocacao(
  locacaoId: string
): Promise<OcorrenciaLocacao[]> {
  const ocorrencias =
    await obterTodasOcorrencias();

  return ocorrencias.filter(
    (o) => o.locacaoId === locacaoId
  );
}

export async function obterOcorrenciaPorId(
  id: string
): Promise<OcorrenciaLocacao | null> {
  const ocorrencias =
    await obterTodasOcorrencias();

  return (
    ocorrencias.find(
      (o) => o.id === id
    ) || null
  );
}

export async function atualizarOcorrencia(
  id: string,
  dados: Partial<OcorrenciaLocacao>
): Promise<OcorrenciaLocacao> {
  const ocorrencias =
    await obterTodasOcorrencias();

  const indice = ocorrencias.findIndex(
    (o) => o.id === id
  );

  if (indice === -1) {
    throw new Error(
      "Ocorrência não encontrada"
    );
  }

  const atualizada = {
    ...ocorrencias[indice],
    ...dados,
  };

  ocorrencias[indice] = atualizada;

  await AsyncStorage.setItem(
    OCORRENCIAS_KEY,
    JSON.stringify(ocorrencias)
  );

  return atualizada;
}

export async function deletarOcorrencia(
  id: string
): Promise<void> {
  const ocorrencias =
    await obterTodasOcorrencias();

  await AsyncStorage.setItem(
    OCORRENCIAS_KEY,
    JSON.stringify(
      ocorrencias.filter(
        (o) => o.id !== id
      )
    )
  );
}
