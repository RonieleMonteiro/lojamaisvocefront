# Passo a passo  — Frontend React

Organizado por pasta. No final tem um exemplo completo (Clientes) —
os próximos módulos (Vendedores, Produtos, Tipo de Produto, Vendas)
são a **mesma estrutura repetida**, só trocando o nome.

## Instalação

```bash
cd Frontend
npm create vite@latest . -- --template react
npm install
npm install react-router-dom
```

O Vite já cria o `package.json` sozinho — não precisa criar nem editar
na mão, só entender o que tem lá (toda vez que roda `npm install
<pacote>`, ele atualiza esse arquivo automaticamente):

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.0"
  },
  "devDependencies": {
    "vite": "^5.4.1"
  }
}
```

- `dependencies` — bibliotecas que o projeto precisa pra **rodar** (React e o React Router que instalamos).
- `devDependencies` — usadas só enquanto você **desenvolve** (o Vite, que não vai pra versão final).
- `scripts` — atalhos chamados com `npm run <nome>`. `npm run dev` é o que vamos usar o tempo todo.

## Estrutura de pastas (criar essas pastas dentro de `src/`)

```
src/
├── main.jsx
├── App.jsx
├── index.css
├── api/            <- arquivos de configuração/conexão com a API
├── components/     <- pedaços de tela reaproveitáveis
└── pages/          <- uma tela completa por arquivo
```

---

## `api/` — arquivos de configuração da API

### `src/api/config.js`

```js
export const API_BASE_URL = "http://localhost:5173/api";
```

### `src/api/clientes.js`

```js
import { API_BASE_URL } from "./config";

export async function buscarClientes() {
  const resposta = await fetch(`${API_BASE_URL}/Clientes`);

  if (!resposta.ok) {
    throw new Error(`Erro ao buscar clientes: ${resposta.status}`);
  }

  return resposta.json();
}
```

---

## `components/` — pedaços reaproveitáveis em toda página

### `src/components/TituloPagina.jsx`

```jsx
function TituloPagina({ titulo }) {
  return <h1>{titulo}</h1>;
}

export default TituloPagina;
```

---

## `pages/` — a tela completa

### `src/pages/Clientes.jsx`

```jsx
import { useState, useEffect } from "react";
import TituloPagina from "../components/TituloPagina";
import { buscarClientes } from "../api/clientes";

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await buscarClientes();
        setClientes(dados);
      } catch (erroCapturado) {
        setErro(erroCapturado.message);
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  if (carregando) return <p>Carregando...</p>;
  if (erro) return <p style={{ color: "red" }}>Erro: {erro}</p>;

  return (
    <div>
      <TituloPagina titulo="Clientes" />
      <table className="tabela">
        <thead>
          <tr>
            <th>Id</th>
            <th>Nome</th>
            <th>CPF</th>
            <th>Email</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              <td>{cliente.id}</td>
              <td>{cliente.nome}</td>
              <td>{cliente.cpf}</td>
              <td>{cliente.email ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Clientes;
```

### `src/pages/Vendedores.jsx`, `Produtos.jsx`, `TiposProduto.jsx`, `Vendas.jsx`

Placeholder, pra rota não quebrar enquanto não implementa de verdade:

```jsx
import TituloPagina from "../components/TituloPagina";

function Vendedores() {
  return (
    <div>
      <TituloPagina titulo="Vendedores" />
      <p>Em construção.</p>
    </div>
  );
}

export default Vendedores;
```

(repete trocando o nome pra `Produtos`, `TiposProduto`, `Vendas`)

---

## `components/` — o Sidebar (menu lateral)

### `src/components/Sidebar.jsx`

```jsx
import { NavLink } from "react-router-dom";

const itensMenu = [
  { rota: "/clientes", rotulo: "Clientes" },
  { rota: "/vendedores", rotulo: "Vendedores" },
  { rota: "/tipos-produto", rotulo: "Tipo de Produto" },
  { rota: "/produtos", rotulo: "Produtos" },
  { rota: "/vendas", rotulo: "Vendas" },
];

function Sidebar() {
  return (
    <nav className="sidebar">
      <h2>LojaMaisVoce</h2>
      <ul>
        {itensMenu.map((item) => (
          <li key={item.rota}>
            <NavLink
              to={item.rota}
              className={({ isActive }) => (isActive ? "ativo" : "")}
            >
              {item.rotulo}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Sidebar;
```

### `src/components/Layout.jsx`

É quem coloca o Sidebar fixo do lado, e troca só o conteúdo da direita
conforme a rota (`<Outlet />` é o "buraco" onde a página atual entra):

```jsx
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function Layout() {
  return (
    <div className="layout">
      <Sidebar />
      <main className="conteudo-pagina">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
```

---

## Ligando tudo — `App.jsx` e `main.jsx` (com rotas)

**É aqui que as rotas ficam.** Cada `<Route path="..." element={...} />`
é uma tela do menu — pra adicionar um módulo novo, é só adicionar uma
linha `<Route>` aqui.

### `src/App.jsx`

```jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Clientes from "./pages/Clientes";
import Vendedores from "./pages/Vendedores";
import TiposProduto from "./pages/TiposProduto";
import Produtos from "./pages/Produtos";
import Vendas from "./pages/Vendas";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/clientes" replace />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="vendedores" element={<Vendedores />} />
        <Route path="tipos-produto" element={<TiposProduto />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="vendas" element={<Vendas />} />
      </Route>
    </Routes>
  );
}

export default App;
```

Repare: `<Layout>` é a rota "pai" — o Sidebar dele aparece em **todas**
as rotas filhas de dentro (`clientes`, `vendedores`...), porque elas
caem dentro do `<Outlet />` do Layout. Não precisa repetir o Sidebar
em cada página.

### `src/main.jsx`

O `<BrowserRouter>` é obrigatório envolvendo o `<App />` — sem ele,
`Routes`/`Route`/`NavLink`/`Outlet` não funcionam:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

---

## Estilizando — `src/index.css`

As classes aqui batem com o que já foi usado no código acima
(`className="sidebar"`, `className="ativo"` no NavLink,
`className="tabela"`, `className="layout"`, `className="conteudo-pagina"`)
— sem estilo nenhum "solto" que não corresponde a nada no JSX:

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background-color: #f3f4f6;
}

.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  background-color: #1f2937;
  padding: 24px 16px;
  flex-shrink: 0;
}

.sidebar h2 {
  color: #ffffff;
  font-size: 18px;
  margin: 0 0 24px;
}

.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar a {
  display: block;
  padding: 10px 12px;
  margin-bottom: 4px;
  border-radius: 6px;
  color: #d1d5db;
  text-decoration: none;
}

.sidebar a:hover {
  background-color: #374151;
}

.sidebar a.ativo {
  background-color: #2563eb;
  color: #ffffff;
  font-weight: bold;
}

.conteudo-pagina {
  flex: 1;
  padding: 32px;
}

.tabela {
  width: 100%;
  border-collapse: collapse;
  background-color: #ffffff;
}

.tabela th,
.tabela td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
}

.tabela thead {
  background-color: #e5e7eb;
}
```

---

## Rodando

```bash
# terminal 1
cd LojaMaisVoce
dotnet run

# terminal 2
cd Frontend
npm run dev
```

---

