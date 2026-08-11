import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TituloPagina from "../components/TituloPagina";
import { buscarClientePorId, criarCliente, atualizarCliente } from "../api/clientes";

const CAMPOS_INICIAIS = {
  nome: "",
  cpf: "",
  dataNascimento: "",
  telefone: "",
  email: "",
  endereco: "",
  bairro: "",
  numeroEndereco: "",
  cidade: "",
  uf: "",
  cep: "",
};

function ClienteForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const emEdicao = Boolean(id);

  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [carregando, setCarregando] = useState(emEdicao);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!emEdicao) return;

    async function carregarCliente() {
      try {
        const dados = await buscarClientePorId(id);
        setCampos({
          nome: dados.nome ?? "",
          cpf: dados.cpf ?? "",
          dataNascimento: dados.dataNascimento ?? "",
          telefone: dados.telefone ?? "",
          email: dados.email ?? "",
          endereco: dados.endereco ?? "",
          bairro: dados.bairro ?? "",
          numeroEndereco: dados.numeroEndereco ?? "",
          cidade: dados.cidade ?? "",
          uf: dados.uf ?? "",
          cep: dados.cep ?? "",
        });
      } catch (erroCapturado) {
        setErro(erroCapturado.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarCliente();
  }, [id, emEdicao]);

  function handleChange(campo) {
    return (evento) => {
      setCampos((atual) => ({ ...atual, [campo]: evento.target.value }));
    };
  }

  async function handleSubmit(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErro(null);

    // Campos opcionais vazios viram null (não ""), porque o back-end
    // valida formato em alguns deles (ex: [EmailAddress] no Email) e
    // rejeita string vazia com erro 400 — null passa direto, já que
    // são todos opcionais.
    const payload = {
      nome: campos.nome,
      cpf: campos.cpf,
      dataNascimento: campos.dataNascimento || null,
      telefone: campos.telefone || null,
      email: campos.email || null,
      endereco: campos.endereco || null,
      bairro: campos.bairro || null,
      numeroEndereco: campos.numeroEndereco || null,
      cidade: campos.cidade || null,
      uf: campos.uf || null,
      cep: campos.cep || null,
    };

    try {
      if (emEdicao) {
        const { cpf, ...dadosParaAtualizar } = payload;
        await atualizarCliente(id, dadosParaAtualizar);
      } else {
        await criarCliente(payload);
      }
      navigate("/clientes");
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <div>
        <TituloPagina titulo={emEdicao ? "Editar Cliente" : "Novo Cliente"} />
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div>
      <TituloPagina titulo={emEdicao ? "Editar Cliente" : "Novo Cliente"} />

      {erro && <p className="mensagem-erro">{erro}</p>}

      <form className="formulario" onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="nome">Nome *</label>
          <input
            id="nome"
            type="text"
            required
            value={campos.nome}
            onChange={handleChange("nome")}
          />
        </div>

        <div className="campo">
          <label htmlFor="cpf">CPF *</label>
          <input
            id="cpf"
            type="text"
            required
            value={campos.cpf}
            onChange={handleChange("cpf")}
            disabled={emEdicao}
          />
          {emEdicao && <small>O CPF não pode ser alterado depois do cadastro.</small>}
        </div>

        <div className="campo">
          <label htmlFor="dataNascimento">Data de nascimento</label>
          <input
            id="dataNascimento"
            type="date"
            value={campos.dataNascimento}
            onChange={handleChange("dataNascimento")}
          />
        </div>

        <div className="campo">
          <label htmlFor="telefone">Telefone</label>
          <input
            id="telefone"
            type="text"
            value={campos.telefone}
            onChange={handleChange("telefone")}
          />
        </div>

        <div className="campo">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={campos.email}
            onChange={handleChange("email")}
          />
        </div>

        <div className="campo">
          <label htmlFor="endereco">Endereço</label>
          <input
            id="endereco"
            type="text"
            value={campos.endereco}
            onChange={handleChange("endereco")}
          />
        </div>

        <div className="campo">
          <label htmlFor="numeroEndereco">Número</label>
          <input
            id="numeroEndereco"
            type="text"
            value={campos.numeroEndereco}
            onChange={handleChange("numeroEndereco")}
          />
        </div>

        <div className="campo">
          <label htmlFor="bairro">Bairro</label>
          <input
            id="bairro"
            type="text"
            value={campos.bairro}
            onChange={handleChange("bairro")}
          />
        </div>

        <div className="campo">
          <label htmlFor="cidade">Cidade</label>
          <input
            id="cidade"
            type="text"
            value={campos.cidade}
            onChange={handleChange("cidade")}
          />
        </div>

        <div className="campo campo-pequeno">
          <label htmlFor="uf">UF</label>
          <input
            id="uf"
            type="text"
            maxLength={2}
            value={campos.uf}
            onChange={handleChange("uf")}
          />
        </div>

        <div className="campo">
          <label htmlFor="cep">CEP</label>
          <input
            id="cep"
            type="text"
            value={campos.cep}
            onChange={handleChange("cep")}
          />
        </div>

        <div className="acoes-formulario">
          <button type="submit" className="btn btn-primario" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </button>
          <button type="button" className="btn btn-secundario" onClick={() => navigate("/clientes")}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

export default ClienteForm;
