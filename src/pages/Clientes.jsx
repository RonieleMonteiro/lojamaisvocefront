import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TituloPagina from "../components/TituloPagina";
import { buscarClientes, excluirCliente } from "../api/clientes";

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    carregarClientes();
  }, []);

  async function carregarClientes() {
    try {
      setCarregando(true);
      const dados = await buscarClientes();
      setClientes(dados);
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setCarregando(false);
    }
  }

  async function handleExcluir(cliente) {
    const confirmou = window.confirm(`Excluir o cliente "${cliente.nome}"?`);
    if (!confirmou) return;

    try {
      await excluirCliente(cliente.id);
      setClientes((atual) => atual.filter((c) => c.id !== cliente.id));
    } catch (erroCapturado) {
      alert(`Não foi possível excluir: ${erroCapturado.message}`);
    }
  }

  if (carregando) {
    return (
      <div>
        <TituloPagina titulo="Clientes" />
        <p>Carregando clientes...</p>
      </div>
    );
  }

  if (erro) {
    return (
      <div>
        <TituloPagina titulo="Clientes" />
        <p className="mensagem-erro">Erro ao carregar clientes: {erro}</p>
        <p>Confira se a API está rodando em http://localhost:5173.</p>
      </div>
    );
  }

  const clientesFiltrados = clientes.filter((cliente) =>
    cliente.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <div className="cabecalho-pagina">
        <TituloPagina titulo="Clientes" />
        <Link to="/clientes/novo" className="btn btn-primario">
          + Novo Cliente
        </Link>
      </div>

      <input
        type="text"
        placeholder="Buscar por nome..."
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
        className="campo-busca"
      />

      {clientesFiltrados.length === 0 ? (
        <p>Nenhum cliente encontrado.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Id</th>
              <th>Nome</th>
              <th>CPF</th>
              <th>Email</th>
              <th>Telefone</th>
              <th>Cidade/UF</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientesFiltrados.map((cliente) => (
              <tr key={cliente.id}>
                <td>{cliente.id}</td>
                <td>{cliente.nome}</td>
                <td>{cliente.cpf}</td>
                <td>{cliente.email ?? "-"}</td>
                <td>{cliente.telefone ?? "-"}</td>
                <td>
                  {cliente.cidade ? `${cliente.cidade}/${cliente.uf ?? "-"}` : "-"}
                </td>
                <td className="acoes">
                  <Link to={`/clientes/${cliente.id}/editar`} className="btn btn-secundario">
                    Editar
                  </Link>
                  <button onClick={() => handleExcluir(cliente)} className="btn btn-perigo">
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Clientes;
