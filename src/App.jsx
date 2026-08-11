import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Clientes from "./pages/Clientes";
import ClienteForm from "./pages/ClienteForm";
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
        <Route path="clientes/novo" element={<ClienteForm />} />
        <Route path="clientes/:id/editar" element={<ClienteForm />} />
        <Route path="vendedores" element={<Vendedores />} />
        <Route path="tipos-produto" element={<TiposProduto />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="vendas" element={<Vendas />} />
      </Route>
    </Routes>
  );
}

export default App;
