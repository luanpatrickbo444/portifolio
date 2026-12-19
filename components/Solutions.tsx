export function Solutions({ quote }: { quote: (choice: number) => void }) {
  return (
    <>
      <section className="light" id="solucoes">
        <div className="label">Soluções de transporte</div>
        <div className="intro">
          <h2>
            Um percurso,
            <br />
            <em>dois modais.</em>
          </h2>
          <p>
            Na viagem ilustrativa, a carga sai de uma fazenda em Mato Grosso, embarca em Santos e chega
            a Roterdã, nos Países Baixos. Para cotar a sua rota, escolha um trecho ou combine os dois.
          </p>
        </div>
        <div className="grid">
          <div>
            <div className="photo">
              <img loading="lazy" src="/terra.webp" alt="Carreta vermelha da LBX junto às plantações" />
            </div>
            <h3>Terrestre</h3>
            <p>
              Da fazenda ao terminal ou do porto ao armazém. Informe os pontos de coleta e entrega e as
              condições de acesso para o caminhão.
            </p>
            <button className="text" onClick={() => quote(2)}>
              Cotar transporte terrestre
            </button>
          </div>
          <div>
            <div className="photo">
              <img loading="lazy" src="/mar.webp" alt="Navio porta-contêineres da LBX no Atlântico" />
            </div>
            <h3>Aquaviário</h3>
            <p>
              Para o transporte entre portos, indique os terminais de embarque e desembarque, o volume
              da carga e a data prevista.
            </p>
            <button className="text" onClick={() => quote(1)}>
              Cotar transporte aquaviário
            </button>
          </div>
        </div>
      </section>
      <article id="empresa">
        <div>
          <div className="label">A LBX</div>
          <h2>
            Sua rota,
            <br />
            <em>uma cotação.</em>
          </h2>
          <p>
            A LBX Transportes Aquaviários e Terrestres reúne os trechos rodoviário e aquaviário em um
            único pedido de frete. Descreva o percurso da sua carga para a equipe avaliar a rota.
          </p>
          <button className="btn gold" onClick={() => quote(3)}>
            Cotar rota integrada
          </button>
        </div>
        <div id="duvidas">
          <div className="label">Dúvidas frequentes</div>
          <details open>
            <summary>Como combinar os dois modais?</summary>
            <p>
              Selecione “Integrado” e indique a origem e o destino final. Se já souber quais portos
              serão usados, inclua os nomes na descrição da carga.
            </p>
          </details>
          <details>
            <summary>O que determina o valor do frete?</summary>
            <p>
              O trajeto, o peso, as dimensões e os cuidados exigidos pela mercadoria influenciam o
              preço. Informe também se há horários específicos de coleta ou entrega.
            </p>
          </details>
          <details>
            <summary>Como confirmar uma rota?</summary>
            <p>
              Prepare a solicitação e compartilhe com seu contato comercial da LBX. A equipe precisa
              confirmar a disponibilidade, o preço e o prazo antes da contratação.
            </p>
          </details>
        </div>
      </article>
    </>
  )
}
