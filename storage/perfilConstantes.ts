import { PerfilCliente } from "@/types";

export const PERFIS_PADRAO: PerfilCliente[] = [
  {
    id: "estudante",
    nome: "Estudante",
    descricao: "Cliente com perfil de estudante",
  },
  {
    id: "prof-lib",
    nome: "Profissional Liberal",
    descricao: "Cliente com perfil de profissional liberal",
  },
  {
    id: "servidor",
    nome: "Servidor Público",
    descricao: "Cliente com perfil de servidor público",
  },
  {
    id: "empresario",
    nome: "Empresário",
    descricao: "Cliente com perfil de empresário",
  },
  {
    id: "aposentado",
    nome: "Aposentado",
    descricao: "Cliente com perfil de aposentado",
  },
];

export const obterPerfis = (): PerfilCliente[] => PERFIS_PADRAO;
export const obterPerfilPorId = (id: string): PerfilCliente | undefined =>
  PERFIS_PADRAO.find((p) => p.id === id);
