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
