import { API_BASE_URL } from "./config";

export async function buscarClientes() {
  const resposta = await fetch(`${API_BASE_URL}/Clientes`);

  if (!resposta.ok) {
    throw new Error(`Erro ao buscar clientes: ${resposta.status}`);
  }

  return resposta.json();
}

export async function buscarClientePorId(id) {
  const resposta = await fetch(`${API_BASE_URL}/Clientes/${id}`);

  if (!resposta.ok) {
    throw new Error(`Erro ao buscar cliente: ${resposta.status}`);
  }

  return resposta.json();
}

export async function criarCliente(dadosCliente) {
  const resposta = await fetch(`${API_BASE_URL}/Clientes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dadosCliente),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao criar cliente: ${resposta.status}`);
  }

  return resposta.json();
}

export async function atualizarCliente(id, dadosCliente) {
  const resposta = await fetch(`${API_BASE_URL}/Clientes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dadosCliente),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao atualizar cliente: ${resposta.status}`);
  }
}

export async function excluirCliente(id) {
  const resposta = await fetch(`${API_BASE_URL}/Clientes/${id}`, {
    method: "DELETE",
  });

  if (!resposta.ok) {
    throw new Error(`Erro ao excluir cliente: ${resposta.status}`);
  }
}
