export type Cliente = {
  id: string;
  nome: string;
  telefone: string;
};

export type Veiculo = {
  id: string;
  nome: string;
  tipo: "Passeio" | "Frete";
};

export type Funcionario = {
  id: string;
  nome: string;
};

export type Locacao = {
  id: string;
  cliente: string;
  veiculo: string;
};

export type Ocorrencia = {
  id: string;
  descricao: string;
  intensidade: number;
};
