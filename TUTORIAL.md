# Tutorial: Frontend em React para o LojaMaisVoce

Esse tutorial assume que você **nunca usou React na vida**. A ideia
aqui é construir o projeto **em passos pequenos, rodando e vendo o
resultado a cada passo** — nunca escrevendo 10 arquivos "às cegas" pra
só depois descobrir se funcionou. Cada etapa tem um **Checkpoint**:
"rode isso agora, e é isso que você deve ver na tela".

### Onde vamos chegar

No final, ao rodar o projeto, você vai ver: um **menu lateral escuro**,
à esquerda, com 5 opções (Clientes, Vendedores, Tipo de Produto,
Produtos, Vendas) — a opção da tela atual destacada em azul. À direita,
a **tela de Clientes** aberta por padrão: um campo de busca no topo, e
abaixo uma tabela com Id, Nome, CPF, Email, Telefone e Cidade/UF de
cada cliente cadastrado — dados **reais**, vindos do banco de dados
através da nossa API em C#, não dados inventados no React.

Todo código deste tutorial é o código real do projeto (o mesmo que já
está rodando em `Frontend/`) — nenhum exemplo é descartável.

---

## 0. JavaScript moderno que vamos usar

Antes de tocar em React, uma revisão rápida de 6 sintaxes de
JavaScript moderno que aparecem o tempo todo no código a seguir. Não
precisa decorar agora — pode voltar aqui como consulta enquanto lê o
resto do tutorial.

### 0.1. Arrow function (função de seta)

Só outro jeito de escrever uma função, mais curto:

```js
// jeito tradicional
function somar(a, b) {
  return a + b;
}

// arrow function — mesma coisa
const somar = (a, b) => {
  return a + b;
};

// arrow function ainda mais curta (quando o corpo é só um "return")
const somar = (a, b) => a + b;
```

No React, quase toda função vira uma arrow function — inclusive
funções passadas como argumento pra outras funções.

### 0.2. Destructuring (desestruturação)

Jeito de "puxar" valores de dentro de um objeto ou array direto pra
variáveis, sem escrever `objeto.campo` toda hora:

```js
const cliente = { nome: "Maria", cpf: "111.111.111-11" };

// sem destructuring
const nome = cliente.nome;

// com destructuring — mesma coisa, mais curto
const { nome } = cliente;
```

Também existe destructuring de **array**, onde a ordem importa (o
primeiro item vira a primeira variável, o segundo vira a segunda):

```js
const dupla = ["primeiro", "segundo"];
const [a, b] = dupla; // a = "primeiro", b = "segundo"
```

Isso vai aparecer o tempo todo com o `useState` do React (seção 8).

### 0.3. Template string (texto com variável dentro)

Em vez de concatenar texto com `+`, usa-se crase (`` ` ``) e `${}`:

```js
const nome = "Maria";

// jeito antigo
const mensagem = "Olá, " + nome + "!";

// template string — mesma coisa
const mensagem = `Olá, ${nome}!`;
```

### 0.4. import / export

Cada arquivo `.js`/`.jsx` é um **módulo** — só existe fora dele o que
ele decide "exportar", e outro arquivo só consegue usar isso se
"importar". Existem dois tipos:

```js
// export DEFAULT — só pode ter UM por arquivo, e o nome na importação
// pode ser qualquer um (não precisa bater com o nome original)
export default function TituloPagina() { /* ... */ }
// em outro arquivo:
import TituloPagina from "./TituloPagina";

// export NOMEADO (com chaves {}) — pode ter vários por arquivo, e o
// nome na importação PRECISA ser exatamente igual ao exportado
export function buscarClientes() { /* ... */ }
// em outro arquivo:
import { buscarClientes } from "./clientes";
```

Vamos usar os dois tipos: nossos componentes usam `export default`, e
nossas funções de API usam export nomeado.

### 0.5. Promise, async/await e fetch

Buscar dados de uma API leva um tempinho (a requisição viaja pela
rede) — o JavaScript não *para* esperando, ele continua rodando outras
coisas e avisa quando o resultado chega. Isso é uma **Promise**
("promessa" de um valor futuro).

`await` é a forma mais simples de "esperar" uma Promise terminar, mas
só funciona dentro de uma função marcada como `async`:

```js
async function buscarAlgumaCoisa() {
  const resposta = await fetch("http://algum-endereco/api/dados");
  const dados = await resposta.json();
  return dados;
}
```

`fetch` é uma função **do próprio navegador** (não precisa instalar
nada) pra fazer requisições HTTP — é assim que o React vai conversar
com nossa API em C#.

### 0.6. `.map()` e `.filter()` em arrays

Duas funções que todo array JavaScript já tem prontas:

```js
const numeros = [1, 2, 3];

// .map() transforma cada item em outra coisa, devolve um array NOVO
const dobrados = numeros.map((n) => n * 2); // [2, 4, 6]

// .filter() devolve só os itens que passam num teste, array NOVO
const maioresQue1 = numeros.filter((n) => n > 1); // [2, 3]
```

No React, `.map()` transforma uma lista de dados (ex: lista de
clientes vinda da API) numa lista de elementos JSX (linhas de tabela)
— vamos usar bastante.

---

## 1. O que é React, rapidamente

React é uma biblioteca JavaScript pra construir a interface (o que o
usuário vê e clica) dividindo a tela em pedaços reutilizáveis chamados
**componentes**. Cada componente é responsável por um pedaço da tela
(um menu, uma tabela, um botão), e o React se encarrega de redesenhar
só o que precisa mudar quando os dados mudam — sem você precisar
manipular o HTML na mão.

O back-end (`LojaMaisVoce`, em C#) guarda e processa os dados. O React
só existe pra **mostrar** esses dados numa tela e permitir o usuário
interagir — ele não guarda nada de forma permanente sozinho.

---

## 2. Pré-requisitos

React roda em cima do **Node.js** — o motor que executa JavaScript fora
do navegador, usado aqui só pelas ferramentas de desenvolvimento.

1. Baixe e instale o Node.js LTS em https://nodejs.org
2. Confirme que instalou certo, num terminal:

```bash
node -v
npm -v
```

`npm` (Node Package Manager) é o programa que baixa e gerencia
"pacotes" — bibliotecas prontas escritas por outras pessoas, como o
próprio React. Se cada comando responder com um número de versão (em
vez de erro "comando não encontrado"), está tudo certo.

---

## Passo 1 — Criar o projeto e ver ele rodando pela primeira vez

Dentro da pasta `Frontend`, rode:

```bash
npm create vite@latest . -- --template react
```

O `.` diz pro Vite criar o projeto **na pasta atual** (`Frontend`), em
vez de criar mais uma subpasta dentro dela. Confirme se ele perguntar
se pode usar a pasta mesmo estando vazia.

Instale as dependências:

```bash
npm install
```

Esse comando lê o `package.json` (criado pelo Vite, lista as
bibliotecas que o projeto usa) e baixa cada uma pra dentro da pasta
`node_modules` — uma pasta gigante que o Git **não** deve versionar (o
Vite já cria um `.gitignore` cuidando disso).

Suba o servidor de desenvolvimento:

```bash
npm run dev
```

> **Checkpoint 1:** o terminal mostra um endereço, tipo
> `http://localhost:5173/`. Abra no navegador — deve aparecer a
> página **padrão do Vite**: dois logos (Vite e React) e um botão de
> contador de cliques. Se você vê essa tela, a instalação funcionou.
> Pode deixar esse terminal aberto ou parar com `Ctrl+C` — vamos rodar
> de novo daqui a pouco.

> **Atenção — conflito de porta:** nosso back-end (`LojaMaisVoce`)
> também roda por padrão em `http://localhost:5173`. Se o back-end já
> estiver rodando quando você der `npm run dev`, o Vite detecta a
> porta ocupada e sobe automaticamente em `5174` (ele avisa isso no
> terminal). É normal — só preste atenção em qual porta é qual:
> **5173 = back-end (API)**, **outra porta = front-end (React)**.

---

## Passo 2 — Faxina no projeto padrão

O Vite criou uns arquivos de exemplo que não vamos usar. Vamos limpar
antes de começar a escrever nosso próprio código.

1. Apague **todo o conteúdo** de `src/App.jsx` (deixe o arquivo vazio)
2. Apague **todo o conteúdo** de `src/index.css` (deixe o arquivo
   vazio)
3. Apague o arquivo `src/App.css` inteiro
4. Apague a pasta `src/assets` inteira (tinha só o logo do React, que
   não vamos usar)
5. Crie 3 pastas vazias dentro de `src/`: `api`, `components`, `pages`

> **Checkpoint 2:** se você rodar `npm run dev` agora, o navegador vai
> mostrar uma **tela de erro** (fundo vermelho/escuro, uma mensagem
> tipo `The requested module '/src/App.jsx' does not provide an
> export named 'default'`). **Isso é esperado** — `App.jsx` está vazio,
> então não existe mais nenhum componente pra mostrar. Essa tela de
> erro do Vite é sua amiga: sempre que algo quebrar daqui pra frente,
> é ali que vai aparecer a pista de qual arquivo e qual linha tem
> problema. Vamos resolver esse erro específico já no próximo passo.

---

## Passo 3 — Instalando o React Router

Nosso menu lateral precisa trocar de "página" quando clicamos em
Clientes, Vendedores, etc., mas continuamos dentro do mesmo projeto
React (só existe um `index.html` de verdade, carregado uma vez). Isso
se chama **SPA (Single Page Application)**, e quem gerencia essa troca
de telas dentro do React é a biblioteca **React Router**.

```bash
npm install react-router-dom
```

Ainda não vamos usar — só deixando instalado. Vamos usá-la a partir do
Passo 7.

---

## Passo 4 — Seu primeiro componente: `TituloPagina`

Vamos criar o componente mais simples do projeto, pra entender a
anatomia de um componente React sem a complicação extra de buscar
dados. Toda página do sistema vai usar esse componente pra mostrar seu
título — ele já nasce sendo usado de verdade.

Crie `src/components/TituloPagina.jsx`:

```jsx
function TituloPagina({ titulo }) {
  return <h1 className="titulo-pagina">{titulo}</h1>;
}

export default TituloPagina;
```

Destrinchando cada linha — isso vai se repetir em todos os outros
componentes do projeto:

- `function TituloPagina({ titulo }) { ... }` — um componente React é,
  literalmente, **uma função JavaScript comum**. A única regra é: o
  nome da função começa com letra maiúscula (`TituloPagina`, não
  `tituloPagina`) — é assim que o React (e quem lê o código) diferencia
  "isso é um componente" de "isso é uma função qualquer".
- `({ titulo })` — todo componente recebe um único parâmetro, chamado
  de **props** (propriedades), que é um objeto. Aqui já usamos
  destructuring (seção 0.2) pra puxar direto o campo `titulo` de dentro
  desse objeto, em vez de escrever `props.titulo`.
- `return <h1 className="titulo-pagina">{titulo}</h1>;` — o componente
  **retorna** o que deve aparecer na tela, escrito em **JSX** (mistura
  de JavaScript com sintaxe parecida com HTML). Por baixo dos panos, o
  Vite converte esse JSX em chamadas de função JavaScript antes de
  mandar pro navegador.
- **`className` em vez de `class`**: no HTML normal se escreve
  `class="titulo-pagina"`. Em JSX isso não pode, porque `class` é
  palavra reservada do JavaScript — por isso o React usa `className`.
  Esse é um dos erros mais comuns de quem está começando: o navegador
  não reclama se você escrever `class` sem querer, mas o estilo
  simplesmente não é aplicado.
- `{titulo}` — dentro do JSX, chaves `{}` abrem uma "janela" pra código
  JavaScript de verdade. Aqui, insere o valor da variável `titulo`
  (vinda das props) no meio do `<h1>`.
- `export default TituloPagina;` — exporta esse componente (seção
  0.4), pra outros arquivos poderem importar e usar.

### Ligando esse componente na tela (checkpoint temporário)

Esse componente sozinho ainda não aparece em lugar nenhum — precisamos
usá-lo dentro do `App.jsx`. Preencha `src/App.jsx` (que deixamos vazio
no Passo 2) com isto **temporariamente**:

```jsx
import TituloPagina from "./components/TituloPagina";

function App() {
  return <TituloPagina titulo="Funcionando!" />;
}

export default App;
```

> **Checkpoint 3:** rode `npm run dev` (se já não estiver rodando) e
> abra o navegador. A tela de erro do Passo 2 sumiu, e agora aparece
> só o texto **"Funcionando!"** como título grande. Isso prova que a
> engrenagem básica — componente → JSX → props → importar → usar —
> está funcionando de ponta a ponta. Esse `App.jsx` é só um teste
> temporário: vamos substituir o conteúdo dele de verdade no Passo 8.

---

## Passo 5 — Conectando com o back-end: a camada de API

Antes de construir a tela de Clientes, vamos separar "como conversar
com a API" de "como desenhar a tela". Isso facilita quando formos criar
as próximas telas (Vendedores, Produtos...), porque vão seguir
exatamente esse mesmo padrão de arquivo.

### 5.1. Endereço base da API

Crie `src/api/config.js`:

```js
export const API_BASE_URL = "http://localhost:5173/api";
```

Centralizamos o endereço aqui porque, se um dia a API mudar de porta ou
for publicada num servidor de verdade, só precisamos trocar em **um**
lugar. `export const` é export nomeado (seção 0.4) — vamos importar
com chaves `{}`.

### 5.2. Funções que conversam com `/api/Clientes`

Crie `src/api/clientes.js`:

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

Explicando linha a linha:

- `import { API_BASE_URL } from "./config";` — importa a constante do
  passo anterior. `"./config"` é um caminho **relativo**: o `.`
  significa "a partir da pasta onde esse arquivo está" (`src/api/`).
- `export async function buscarClientes() { ... }` — função `async`
  (seção 0.5), porque usa `await` dentro. Exportada com export
  nomeado, porque vamos ter várias funções assim no mesmo arquivo
  conforme o projeto crescer (`criarCliente`, `atualizarCliente`...).
- `` `${API_BASE_URL}/Clientes` `` — template string (seção 0.3), monta
  o endereço final: `http://localhost:5173/api/Clientes`.
- `const resposta = await fetch(...)` — dispara a requisição HTTP e
  espera a resposta chegar (o "cabeçalho" da resposta — status, se deu
  certo — não o corpo ainda).
- `resposta.ok` — `true` quando o status HTTP está entre 200 e 299
  (sucesso). Se a API responder com erro, verificamos manualmente e
  lançamos um erro (`throw new Error(...)`) — senão o `fetch`
  "engoliria" o erro silenciosamente, e a tela pareceria funcionar com
  uma lista vazia, sem avisar que algo deu errado.
- `return resposta.json();` — converte o **corpo** da resposta (texto
  puro) pra um array/objeto JavaScript de verdade. Só depois dessa
  linha a lista de clientes vira algo que dá pra usar com `.map()`.

### Checkpoint deste passo

> **Checkpoint 4:** nenhum, de propósito. Esses dois arquivos ainda não
> estão conectados em nenhum componente visível — é só a "tubulação"
> pronta. Não se preocupe em ver algo novo na tela agora; vamos usar
> essas funções já no próximo passo.

### Por que isso vai funcionar sem erro de CORS

Por padrão, o navegador **bloqueia** uma página rodando numa origem
(ex: `http://localhost:5174`, o React) de chamar uma API rodando em
outra origem (ex: `http://localhost:5173`, o back-end) — isso se chama
política de **CORS**, e é uma proteção do navegador, não do React nem
do .NET. Isso já está configurado no back-end (`Program.cs`, com
`AddCors`/`UseCors`), então as chamadas vão funcionar sem erro. Só não
esqueça: **o back-end precisa estar rodando** (`dotnet run` na pasta
do `LojaMaisVoce`) — o front-end sozinho não tem dado nenhum.

---

## Passo 6 — A tela de Clientes (o coração do tutorial)

Agora juntamos tudo: os hooks `useState` e `useEffect` do React com as
funções de API que acabamos de criar, pra montar a tela de verdade.

### 6.1. O que é um "Hook"

`useState` e `useEffect` são **Hooks** — funções especiais do React,
reconhecíveis porque começam com `use`. Só podem ser chamadas dentro
do corpo de um componente (nunca dentro de um `if`, de um `for`, ou de
outra função comum) — essa é a regra principal por enquanto.

### 6.2. O arquivo completo

Crie `src/pages/Clientes.jsx` com **exatamente** este conteúdo — é a
versão final, completa, a mesma que já está rodando no projeto:

```jsx
import { useState, useEffect } from "react";
import TituloPagina from "../components/TituloPagina";
import { buscarClientes } from "../api/clientes";

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [busca, setBusca] = useState("");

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
      <TituloPagina titulo="Clientes" />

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
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Clientes;
```

### 6.3. Entendendo esse arquivo, pedaço por pedaço

**Os 4 states, no topo:**

```jsx
const [clientes, setClientes] = useState([]);
const [carregando, setCarregando] = useState(true);
const [erro, setErro] = useState(null);
const [busca, setBusca] = useState("");
```

Cada linha é destructuring de array (seção 0.2) aplicado ao retorno do
`useState`: sempre **dois** valores, nessa ordem — o valor atual, e a
função pra atualizá-lo. São 4 pedaços de informação independentes que
esse componente precisa "lembrar" entre uma renderização e outra:

- `clientes`: a lista vinda da API (começa vazia, `[]`)
- `carregando`: se ainda estamos esperando a API responder (começa
  `true`, porque mal a tela abre já disparamos a busca)
- `erro`: mensagem de erro, se algo falhar (começa `null`, sem erro)
- `busca`: o texto digitado no campo de filtro (começa `""`, vazio)

**Regra importante:** nunca se muda um state diretamente (nada de
`clientes = dados`). Só se muda chamando a função `set...`
(`setClientes(dados)`) — é essa chamada que avisa o React "esse dado
mudou, redesenhe a tela".

**A busca dos dados:**

```jsx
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
```

- `useEffect(() => { ... }, [])` — registra uma função pra rodar em um
  momento específico da vida do componente. O segundo argumento, o
  array `[]` (vazio), diz **quando**: "rode isso só uma vez, assim que
  o componente aparecer pela primeira vez na tela". Sem o `useEffect`,
  se a busca rodasse direto no corpo do componente, ela rodaria a cada
  redesenho, em loop infinito (buscar → state muda → redesenha →
  buscaria de novo → ...).
- Por que uma função `carregar` `async` **dentro** do `useEffect`, em
  vez do `useEffect` ser `async` direto? Regra técnica do React: a
  função passada pro `useEffect` não pode ser `async` diretamente. Por
  isso o padrão é sempre esse: declarar uma função `async` separada
  ali dentro, e chamá-la logo em seguida (`carregar();`).
- `try { ... } catch (erroCapturado) { ... } finally { ... }` — se
  qualquer linha dentro do `try` "explodir" (por exemplo, o
  `throw new Error(...)` lá do `buscarClientes()`, quando
  `resposta.ok` é falso), a execução pula direto pro `catch`, com o
  erro disponível em `erroCapturado`. O `finally` roda **sempre**, deu
  certo ou errado — por isso é o lugar certo pra desligar o
  `carregando`, senão, no caminho do erro, ele ficaria "carregando"
  pra sempre.

**As duas "saídas antecipadas":**

```jsx
if (carregando) {
  return ( /* mensagem de carregando */ );
}

if (erro) {
  return ( /* mensagem de erro */ );
}
```

Enquanto `carregando` for `true`, o componente **para ali** e devolve
só a mensagem de "Carregando...". Só quando `setCarregando(false)` é
chamado (lá dentro do `useEffect`, depois que os dados chegarem — com
sucesso ou erro) é que o React redesenha o componente do zero,
`carregando` agora é `false`, esse primeiro `if` não entra mais, e o
código continua. Se nesse momento `erro` tiver algum valor (não for
`null`), o segundo `if` para ali e mostra a mensagem de erro. Só se
**nenhum** dos dois `if` disparar é que o código chega lá embaixo, na
tabela de verdade.

**O filtro:**

```jsx
const clientesFiltrados = clientes.filter((cliente) =>
  cliente.nome.toLowerCase().includes(busca.toLowerCase())
);
```

`.filter()` (seção 0.6) percorre a lista completa de clientes e
devolve só os que "passam no teste": o nome do cliente (em minúsculo)
contém o texto digitado (também em minúsculo) — convertemos os dois
com `.toLowerCase()` pra a busca não diferenciar maiúscula de
minúscula. Isso roda **em memória**, sobre a lista que já buscamos da
API uma vez — não é feita uma nova chamada `fetch` a cada letra
digitada.

**O campo de busca:**

```jsx
<input
  type="text"
  placeholder="Buscar por nome..."
  value={busca}
  onChange={(evento) => setBusca(evento.target.value)}
  className="campo-busca"
/>
```

Isso é chamado de **componente controlado**: o valor mostrado no campo
(`value={busca}`) vem sempre do state, nunca "diretamente" do que o
usuário digitou. `onChange` dispara a cada tecla; `evento.target.value`
é o texto atual dentro do `<input>` naquele instante; chamamos
`setBusca(...)` com esse texto, o que atualiza o state, o que faz o
React redesenhar o componente — e nesse redesenho, `clientesFiltrados`
é recalculado com o `busca` atualizado.

**A tabela:**

```jsx
{clientesFiltrados.length === 0 ? (
  <p>Nenhum cliente encontrado.</p>
) : (
  <table className="tabela">
    {/* ... */}
    {clientesFiltrados.map((cliente) => (
      <tr key={cliente.id}>
        <td>{cliente.id}</td>
        <td>{cliente.nome}</td>
        {/* ... */}
      </tr>
    ))}
  </table>
)}
```

- `condição ? seVerdadeiro : seFalso` é o **operador ternário**:
  dentro do `return`, não dá pra usar um `if` normal (JSX só aceita
  **expressões**, não comandos), então usamos isso pra decidir "mostra
  o parágrafo ou mostra a tabela".
- `clientesFiltrados.map((cliente) => (...))` transforma cada cliente
  do array numa linha `<tr>` de tabela — mesma lógica da seção 0.6,
  aplicada a JSX em vez de números.
- `key={cliente.id}` — toda vez que se gera uma lista com `.map()`, o
  React **exige** uma prop `key` única por item, pra saber identificar
  cada linha quando a lista mudar. Usamos `cliente.id` porque já é
  único (vem do banco de dados).
- `cliente.email ?? "-"` — o operador `??` mostra `"-"` quando o valor
  é `null`. Lembra dos campos opcionais do `ClienteResponseDTO`, no
  back-end (`Email`, `Telefone`, `Cidade`...)? É esse `null`, vindo
  direto da API, que tratamos aqui — sem isso, apareceria a palavra
  `null` literal na tela.

### Ligando a tela de Clientes (checkpoint principal)

Troque o conteúdo **temporário** que colocamos no `App.jsx` no Passo 4
por isto:

```jsx
import Clientes from "./pages/Clientes";

function App() {
  return <Clientes />;
}

export default App;
```

> **Checkpoint 5 (o mais importante do tutorial):** rode `npm run dev`
> (o back-end também precisa estar rodando — `dotnet run` na pasta do
> `LojaMaisVoce`) e abra o navegador. Você deve ver: o título
> "Clientes", um campo de busca, e uma **tabela de verdade** com os
> clientes cadastrados no banco de dados — sem estilo bonito ainda
> (isso vem no Passo 9), mas com os dados reais. Digite algo no campo
> de busca e veja a tabela filtrar ao vivo. Se você chegou até aqui e
> vê dados de verdade na tela, o coração do tutorial está funcionando
> — tudo que falta agora é organizar a navegação (menu lateral) e
> deixar bonito.
>
> Se aparecer a mensagem de erro em vermelho em vez da tabela, confira
> se o back-end está rodando em `http://localhost:5173` — é a causa
> mais comum.

---

## Passo 7 — Construindo o Menu Lateral

Com a tela de Clientes funcionando, vamos adicionar a navegação. Três
peças trabalham juntas: o `Sidebar` (a lista de links), o `Layout`
(organiza sidebar + conteúdo da página) e as **rotas** (dizem qual
página aparece em qual URL).

### 7.1. O Sidebar

Crie `src/components/Sidebar.jsx`:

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
      <h2 className="sidebar-titulo">LojaMaisVoce</h2>
      <ul className="sidebar-lista">
        {itensMenu.map((item) => (
          <li key={item.rota}>
            <NavLink
              to={item.rota}
              className={({ isActive }) =>
                isActive ? "sidebar-link sidebar-link-ativo" : "sidebar-link"
              }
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

Detalhando:

- `const itensMenu = [ { rota: ..., rotulo: ... }, ... ];` — array
  comum de objetos, declarado **fora** do componente (não é state,
  porque essa lista de 5 telas nunca muda durante o uso do sistema —
  é dado fixo, não dado dinâmico vindo de uma API).
- `{itensMenu.map((item) => (...))}` — mesmo padrão de `.map()` já
  usado na tabela de clientes: transforma cada item do array `itensMenu`
  num `<li>` com um link dentro.
- `import { NavLink } from "react-router-dom";` — `NavLink` é um
  componente pronto da biblioteca instalada no Passo 3. Parecido com
  um `<a href="...">` do HTML, mas **sem recarregar a página inteira**
  — ele troca só o conteúdo gerenciado pelo React Router. A diferença
  dele pro `Link` (outro componente da mesma biblioteca) é que o
  `NavLink` sabe dizer sozinho se está "na rota ativa" no momento.
- `className={({ isActive }) => isActive ? "..." : "..."}` — aqui
  `className` recebe uma **função**, não um texto fixo. O React Router
  chama essa função automaticamente, passando `{ isActive: true }` (se
  essa é a URL atual) ou `{ isActive: false }`. Usamos isso pra decidir
  qual classe CSS aplicar, destacando visualmente em qual tela o
  usuário está.

### 7.2. O Layout

Crie `src/components/Layout.jsx`:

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

`<Outlet />` é uma peça especial do React Router: é o "buraco" onde o
conteúdo da página atual (Clientes, Vendedores...) vai ser encaixado.
O `Layout` só desenha a "moldura" (sidebar + área de conteúdo) — quem
decide o que entra dentro do `<Outlet />` são as rotas, a seguir.

### 7.3. Páginas placeholder

Antes das rotas, crie as 4 páginas que ainda não vamos implementar de
verdade — senão os links do menu vão dar erro de "página não
encontrada". Todas seguem o mesmo modelo. `src/pages/Vendedores.jsx`:

```jsx
import TituloPagina from "../components/TituloPagina";

function Vendedores() {
  return (
    <div>
      <TituloPagina titulo="Vendedores" />
      <p>Essa tela ainda vai ser construída.</p>
    </div>
  );
}

export default Vendedores;
```

Repita exatamente esse padrão para os outros três arquivos, trocando
só o texto do `titulo` e o nome da função/componente:

- `src/pages/TiposProduto.jsx` → `titulo="Tipo de Produto"`, função
  `TiposProduto`
- `src/pages/Produtos.jsx` → `titulo="Produtos"`, função `Produtos`
- `src/pages/Vendas.jsx` → `titulo="Vendas"`, função `Vendas`

### 7.4. As rotas — substituindo o `App.jsx` de vez

Agora sim, a versão **final** de `src/App.jsx` (substitua o conteúdo
temporário do Passo 6):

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

- Toda rota filha de `<Route path="/" element={<Layout />}>` aparece
  **dentro** do `<Outlet />` do Layout — por isso o Sidebar aparece em
  todas as telas, sem repetir esse código em cada página.
- `<Route index element={<Navigate to="/clientes" replace />} />` —
  quando o usuário abre o sistema direto na raiz (`/`), redirecionamos
  automaticamente pra `/clientes`, que vira a "página inicial".
- Cada `<Route path="..." element={<Componente />} />` associa uma URL
  a um componente de página.

Falta avisar o `main.jsx` que existe um sistema de rotas. Edite
`src/main.jsx` (o Vite já criou; só precisamos envolver o `<App />`
com `<BrowserRouter>`):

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

`BrowserRouter` é quem, por baixo dos panos, fica de olho na URL do
navegador e avisa `<Routes>` qual conteúdo mostrar — sem ele,
`NavLink`, `Route` e `Outlet` não funcionam.

> **Checkpoint 6:** rode `npm run dev` e abra o navegador. Agora
> aparece o **menu lateral** (ainda sem estilo, uma lista simples de
> links) do lado esquerdo, e o conteúdo da tela de Clientes do lado
> direito. Clique em "Vendedores", "Produtos", etc — a URL do
> navegador muda e o conteúdo troca pra "Essa tela ainda vai ser
> construída", sem a página inteira recarregar. Clique de volta em
> "Clientes" — a tabela reaparece.

---

## Passo 8 — Estilizando

Até aqui, tudo funciona mas está feio (HTML sem estilo nenhum). Cole
em `src/index.css`:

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

.sidebar-titulo {
  color: #ffffff;
  font-size: 18px;
  margin-bottom: 24px;
}

.sidebar-lista {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar-link {
  display: block;
  padding: 10px 12px;
  margin-bottom: 4px;
  border-radius: 6px;
  color: #d1d5db;
  text-decoration: none;
}

.sidebar-link:hover {
  background-color: #374151;
}

.sidebar-link-ativo {
  background-color: #2563eb;
  color: #ffffff;
  font-weight: bold;
}

.conteudo-pagina {
  flex: 1;
  padding: 32px;
}

.titulo-pagina {
  margin-top: 0;
}

.campo-busca {
  padding: 8px 12px;
  margin-bottom: 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  width: 280px;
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

.mensagem-erro {
  color: #dc2626;
  font-weight: bold;
}
```

Nenhum componente `.jsx` tem CSS escrito dentro dele — só usamos
`className="sidebar"`, `className="tabela"`, etc, e o navegador junta
com essas regras (o `index.css` já é importado dentro do `main.jsx`,
lá no Passo 7.4). Esse é o jeito mais comum de estilizar em React
quando não se usa uma biblioteca de UI pronta.

> **Checkpoint 7:** rode `npm run dev` de novo (ou só salve o arquivo,
> se o servidor já estiver rodando — o Vite atualiza a tela sozinho).
> Agora sim: o menu lateral fica **escuro**, com a opção da página
> atual **destacada em azul**, e a tabela de Clientes fica organizada,
> com fundo branco e cabeçalho cinza. Esse é o resultado final do
> tutorial.

---

## Passo 9 — Populando o banco e rodando tudo junto

Se a tabela de Clientes aparece vazia ("Nenhum cliente encontrado"), é
porque o banco de dados não tem nenhum cliente cadastrado ainda. Duas
opções:

- Rode o script `Database/CriarBancoLojaMaisVoce.sql` (dentro do
  projeto `LojaMaisVoce`) no SSMS/Azure Data Studio — ele já cadastra
  5 clientes de teste.
- Ou cadastre manualmente pelo Swagger da API
  (`http://localhost:5173/swagger`, endpoint `POST /api/Clientes`).

Pra usar o sistema completo, você precisa dos **dois projetos rodando
ao mesmo tempo**, em dois terminais separados:

**Terminal 1 — Back-end:**
```bash
cd C:\Users\SrMafra-TI\Documents\Aula01\LojaMaisVoce
dotnet run
```

**Terminal 2 — Front-end:**
```bash
cd C:\Users\SrMafra-TI\Documents\Aula01\Frontend
npm run dev
```

Abra o endereço que o Vite mostrar no Terminal 2 (ex:
`http://localhost:5174`) — esse é o resultado final descrito lá no
começo do tutorial: menu lateral escuro, tela de Clientes aberta por
padrão, tabela populada com dados reais, campo de busca funcionando.

---

## Próximos passos

O padrão que a tela de Clientes ensinou (`api/xxx.js` com uma função de
busca + página com `useState`/`useEffect`/carregando/erro/tabela) é o
mesmo que vamos repetir nas próximas telas:

- **Vendedores**: criar `src/api/vendedores.js` (mesmo padrão do de
  Clientes, chamando `/api/Vendedores`) e reescrever
  `src/pages/Vendedores.jsx` seguindo os passos 6.2/6.3.
- **Tipo de Produto** e **Produtos**: mesmo padrão, chamando
  `/api/TiposProduto` e `/api/Produtos`.
- **Vendas**: é a tela mais rica (tem itens dentro da venda, e vamos
  precisar de um formulário pra criar uma venda nova, não só listar) —
  fica pra depois de termos as outras telas de listagem prontas.
- Um formulário (`<form>`) pra **cadastrar um novo Cliente**, usando
  `useState` pra guardar os campos digitados e `fetch` com
  `method: "POST"` pra enviar pra API.
