import TituloPagina from "../components/TituloPagina";
import { buscarVendedores } from "../api/vendedores";
import { useState, useEffect } from "react";

function Vendedores() {
  const [vendedores, setVendedores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await buscarVendedores();
        setVendedores(dados);
      } catch (erroCapturado) {
        setErro(erroCapturado.message);
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);
  if (carregando) {
    return (
      <div>
        <TituloPagina titulo="Vendedores" />
        <p>Carregando vendedores...</p>
      </div>
    );
  }

  if (erro) {
    return (
      <div>
        <TituloPagina titulo="Vendedores" />
        <p className="mensagem-erro">Erro ao carregar vendedores: {erro}</p>
        <p>Confira se a API está rodando em http://localhost:5173.</p>
      </div>
    );
  }

  const vendedoresFiltrados = vendedores.filter((vendedor) =>
    vendedor.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <TituloPagina titulo="Vendedores" />

      <input
        type="text"
        placeholder="Buscar por nome..."
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
        className="campo-busca"
      />

      {vendedoresFiltrados.length === 0 ? (
        <p>Nenhum vendedor encontrado.</p>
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
            </tr>
          </thead>
          <tbody>
            {vendedoresFiltrados.map((vendedor) => (
              <tr key={vendedor.id}>
                <td>{vendedor.id}</td>
                <td>{vendedor.nome}</td>
                <td>{vendedor.cpf}</td>
                <td>{vendedor.email ?? "-"}</td>
                <td>{vendedor.telefone ?? "-"}</td>
                <td>
                  {vendedor.cidade ? `${vendedor.cidade}/${vendedor.uf ?? "-"}` : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Vendedores;
