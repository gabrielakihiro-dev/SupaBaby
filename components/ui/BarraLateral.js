"use client";

import { useEffect, useId, useRef, useState } from "react";
import Icone from "./Icone";
import ItemDeBarra from "./ItemDeBarra";

/**
 * Barra lateral da coordenação. Em tela estreita, o botão Menu abre a navegação.
 * itens: [{ href, rotulo, icone, contador? }] (ITENS_COORDENACAO em menus.js, com os contadores preenchidos pela tela).
 * rodape: nó React no fim da barra, para o botão "Sair" e o nome da pessoa.
 * Dica: a página precisa da classe `sb-com-barra-lateral` para deixar o espaço da barra.
 */
export default function BarraLateral({ itens, ativo, aoNavegar, rodape, rotulo = "Navegação da coordenação" }) {
  const [aberto, setAberto] = useState(false);
  const idMenu = useId();
  const menu = useRef(null);
  const botao = useRef(null);

  useEffect(() => {
    if (!aberto) return;

    const controle = new AbortController();
    const opcoes = { signal: controle.signal };
    const fechar = () => setAberto(false);
    function fecharFora(evento) {
      if (!menu.current?.contains(evento.target) && !botao.current?.contains(evento.target)) fechar();
    }
    document.addEventListener("pointerdown", fecharFora, opcoes);
    document.addEventListener("focusin", fecharFora, opcoes);
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape") {
        fechar();
        botao.current?.focus();
      }
    }, opcoes);
    window.addEventListener("popstate", fechar, opcoes);
    window.matchMedia("(min-width: 981px)").addEventListener("change", fechar, opcoes);
    return () => controle.abort();
  }, [aberto]);

  function navegar(item, evento) {
    aoNavegar?.(item, evento);
    if (!aberto || evento.defaultPrevented) return;
    if (evento.currentTarget.getAttribute("aria-current") === "page") {
      botao.current?.focus({ preventScroll: true });
    }
    setAberto(false);
  }

  return (
    <aside className="sb-barra-lateral">
      <div className="sb-barra-lateral__marca">
        <img src="/marca.svg" alt="SupaBaby" width="161" height="34" />
      </div>
      <button
        ref={botao}
        type="button"
        className="sb-barra-lateral__botao"
        aria-expanded={aberto}
        aria-controls={idMenu}
        onClick={() => setAberto(!aberto)}
      >
        <Icone nome={aberto ? "fechar" : "menu"} />
        Menu
      </button>
      <div id={idMenu} ref={menu} className="sb-barra-lateral__menu">
        <nav aria-label={rotulo}>
          <ul role="list">
            {itens.map((item) => (
              <li key={item.href}>
                <ItemDeBarra item={item} classe="sb-item-lateral" ativo={ativo} aoNavegar={navegar} exato={item.href === "/coordenacao"} />
              </li>
            ))}
          </ul>
        </nav>
        {rodape && <div className="sb-barra-lateral__rodape" onClick={() => setAberto(false)}>{rodape}</div>}
      </div>
    </aside>
  );
}
