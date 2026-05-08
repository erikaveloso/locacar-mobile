export type Cliente = {
  id: string;
  rg: string;
  nome: string;
  rua: string;
  numero: string;
  bairro: string;
  telefone: string;
  perfil: string;
  codigoCartao: string;
  dataFidelizacao: string;
  categoria: "White" | "Silver" | "Gold";
};

export type Veiculo = {
  id: string;
  tipo: "Passeio" | "Frete";
  marca: string;
  nome: string;
  quilometragem: string;
  status: "Disponível" | "Alugado";
  ocupantes?: string;
  capacidadeCarga?: string;
};

export type Funcionario = {
  id: string;
  matricula: string;
  nome: string;
  telefone: string;
  dataNascimento: string;
  salario: string;
  gerente?: string;
  dependenteNome?: string;
  dependenteNascimento?: string;
  dependenteParentesco?: string;
};

export type Locacao = {
  id: string;
  numero: string;
  cliente: string;
  veiculo: string;
  funcionario: string;
  dataLocacao: string;
  dataDevolucao: string;
  status: "Ativa" | "Finalizada";
};

export type Ocorrencia = {
  id: string;
  locacao: string;
  tipo: string;
  descricao: string;
  intensidade: number;
  funcionarioAtendimento: string;
};
