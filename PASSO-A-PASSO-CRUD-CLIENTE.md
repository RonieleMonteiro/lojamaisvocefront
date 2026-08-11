# Passo a passo — CRUD completo de Cliente

Continuação do `PASSO-A-PASSO.md` (que só listava). Aqui adicionamos
**criar, editar e excluir**, sempre reaproveitando o que já existe.

## `api/clientes.js` — as 3 funções que faltavam

Já tínhamos `buscarClientes()`. Adicionando `buscarClientePorId`,
`criarCliente`, `atualizarCliente` e `excluirCliente`:

```js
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
```

**Atenção:** `atualizarCliente` e `excluirCliente` **não** chamam
`resposta.json()` no final. O back-end responde `204 No Content`
nesses dois casos (corpo vazio) — chamar `.json()` num corpo vazio
quebra com erro de parse. Só `buscarClientes`, `buscarClientePorId` e
`criarCliente` têm corpo de resposta de verdade.

---

## `pages/Clientes.jsx` — botão Novo + Editar/Excluir na lista

```jsx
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

  if (carregando) return <p>Carregando clientes...</p>;
  if (erro) return <p className="mensagem-erro">Erro: {erro}</p>;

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

      <table className="tabela">
        <thead>
          <tr>
            <th>Id</th><th>Nome</th><th>CPF</th><th>Email</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {clientesFiltrados.map((cliente) => (
            <tr key={cliente.id}>
              <td>{cliente.id}</td>
              <td>{cliente.nome}</td>
              <td>{cliente.cpf}</td>
              <td>{cliente.email ?? "-"}</td>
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
    </div>
  );
}

export default Clientes;
```

Pontos novos em relação ao que já tínhamos:

- **`carregarClientes` virou uma função nomeada** (não mais só dentro
  do `useEffect`), porque o `useEffect` continua chamando ela uma vez
  ao abrir a tela, mas isso deixa o padrão pronto pra reusar depois se
  precisar recarregar a lista de outro jeito.
- **`handleExcluir`**: pergunta com `window.confirm` (a caixinha nativa
  do navegador "OK/Cancelar") antes de excluir de verdade. Se
  confirmar, chama a API e **atualiza a lista sem recarregar a
  página**, usando `.filter()` pra tirar o cliente excluído do array em
  memória — mais rápido que buscar tudo de novo na API.
- **`<Link to="/clientes/novo">`**: diferente do `<a href>`, não
  recarrega a página — troca só o conteúdo via React Router (mesma
  ideia do `NavLink` do Sidebar, só que sem o destaque de "rota
  ativa").

---

## `pages/ClienteForm.jsx` — um componente só, pra Criar E Editar

Em vez de dois arquivos quase iguais, um componente só que decide o
que fazer olhando se tem `:id` na URL:

```jsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TituloPagina from "../components/TituloPagina";
import { buscarClientePorId, criarCliente, atualizarCliente } from "../api/clientes";

const CAMPOS_INICIAIS = {
  nome: "", cpf: "", dataNascimento: "", telefone: "", email: "",
  endereco: "", bairro: "", numeroEndereco: "", cidade: "", uf: "", cep: "",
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
    // rejeita string vazia com 400 — null passa direto, são opcionais.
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

  if (carregando) return <p>Carregando...</p>;

  return (
    <div>
      <TituloPagina titulo={emEdicao ? "Editar Cliente" : "Novo Cliente"} />
      {erro && <p className="mensagem-erro">{erro}</p>}

      <form className="formulario" onSubmit={handleSubmit}>
        <div className="campo">
          <label htmlFor="nome">Nome *</label>
          <input id="nome" type="text" required value={campos.nome} onChange={handleChange("nome")} />
        </div>

        <div className="campo">
          <label htmlFor="cpf">CPF *</label>
          <input id="cpf" type="text" required value={campos.cpf} onChange={handleChange("cpf")} disabled={emEdicao} />
          {emEdicao && <small>O CPF não pode ser alterado depois do cadastro.</small>}
        </div>

        <div className="campo">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={campos.email} onChange={handleChange("email")} />
        </div>

        {/* ...os outros campos (telefone, endereco, bairro, numeroEndereco,
             cidade, uf, cep, dataNascimento) seguem o mesmo padrão... */}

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
```

### O que esse componente resolve, ponto a ponto

- **`const { id } = useParams();`** — pega o `:id` da URL. Rota
  `/clientes/novo` não tem esse parâmetro, `id` vem `undefined`. Rota
  `/clientes/7/editar` tem `id="7"`.
- **`const emEdicao = Boolean(id);`** — `true` só quando tem `id` na
  URL. Essa única variável decide **tudo** o resto do comportamento:
  título da página, se carrega dados existentes, se o CPF fica travado,
  se chama `criarCliente` ou `atualizarCliente`.
- **`useEffect` com `if (!emEdicao) return;`** — só busca os dados do
  cliente na API quando está editando. Criando do zero não tem o que
  buscar, os campos já começam vazios (`CAMPOS_INICIAIS`).
- **`handleChange(campo)` devolve uma função** — em vez de escrever um
  `onChange` diferente pra cada um dos 11 campos, uma função "fábrica"
  gera o handler certo pra cada um, usando o nome do campo como chave
  do objeto `campos` (`[campo]: evento.target.value`, colchetes = nome
  de propriedade dinâmico).
- **`disabled={emEdicao}` no CPF** — trava o campo visualmente na
  edição. Mas travar só no front não é suficiente: o `payload` também
  **remove** o `cpf` antes de mandar pro back-end
  (`const { cpf, ...dadosParaAtualizar } = payload;`), porque é assim
  que o `ClienteUpdateDTO` do back-end é definido — ele nem aceita
  esse campo.
- **Bug real que encontramos testando:** mandar `""` (string vazia) no
  campo `email` faz o back-end responder `400`, porque o
  `[EmailAddress]` do DTO valida o formato mesmo em campo opcional —
  ele só aceita `null` ou um e-mail de verdade, não texto vazio. Por
  isso o `payload` troca toda string vazia por `null` antes de enviar.

---

## `App.jsx` — as duas rotas novas

```jsx
import ClienteForm from "./pages/ClienteForm";
// ...
<Route path="clientes" element={<Clientes />} />
<Route path="clientes/novo" element={<ClienteForm />} />
<Route path="clientes/:id/editar" element={<ClienteForm />} />
```

O `:id` no path é o que o `useParams()` do `ClienteForm` lê.

---

## `index.css` — botões, cabeçalho e formulário

```css
.cabecalho-pagina {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.btn {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
}

.btn-primario { background-color: #2563eb; color: #ffffff; }
.btn-secundario { background-color: #e5e7eb; color: #1f2937; }
.btn-perigo { background-color: #dc2626; color: #ffffff; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }

.acoes { display: flex; gap: 8px; }

.formulario {
  display: grid;
  grid-template-columns: repeat(2, minmax(200px, 1fr));
  gap: 16px;
  max-width: 640px;
  background-color: #ffffff;
  padding: 20px;
  border-radius: 8px;
}

.campo { display: flex; flex-direction: column; gap: 4px; }
.campo label { font-size: 13px; font-weight: bold; color: #374151; }
.campo input {
  padding: 8px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}
.campo input:disabled { background-color: #f3f4f6; color: #6b7280; }
.campo small { font-size: 11px; color: #6b7280; }

.acoes-formulario {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
  margin-top: 8px;
}
```

---

## Testado de ponta a ponta

Rodei os dois servidores e testei o fluxo completo pelo navegador:
**criar** um cliente pelo formulário → aparece na lista → **editar** o
nome (CPF trava, como esperado) → lista atualiza. O **excluir** foi
confirmado direto na API (`DELETE` retorna `204`, e o cliente some —
`GET` depois dá `404`); a caixinha de confirmação do navegador
(`window.confirm`) não dá pra automatizar num teste headless, mas o
código é o mesmo padrão do resto do CRUD, já validado.

Único bug encontrado e corrigido no processo: e-mail vazio (`""`)
sendo rejeitado pelo back-end — resolvido convertendo campos opcionais
vazios para `null` antes de enviar (seção do `ClienteForm.jsx` acima).
