import { API_BASE_URL } from "./config";

export async function buscarVendedores() {
  const resposta = await fetch(`${API_BASE_URL}/Vendedores`);

  if (!resposta.ok) {
    throw new Error(`Erro ao buscar Vendedores: ${resposta.status}`);
  }

  return resposta.json();
}
