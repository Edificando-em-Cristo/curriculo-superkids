# Currículo SuperKids 2027–2028

Site do currículo do ministério infantil SuperKids (Igreja Edificando em Cristo). Mostra, para famílias e para quem ministra, o que cada criança vive em cada domingo, do Berçário à Connect.

É um site estático: HTML, CSS e JavaScript puro, sem banco de dados e sem etapa de build. Funciona em qualquer hospedagem de arquivos (GitHub Pages, Netlify, servidor próprio).

## Como mudar o conteúdo

Todo o material fica em **`curriculo.json`**. Para corrigir um título, uma data, uma frase ou uma mensagem aos pais, edite só esse arquivo e publique de novo. O site se atualiza sozinho.

| Campo | O que é |
|---|---|
| `faixas[]` | As cinco faixas, na ordem em que aparecem no site |
| `faixas[].marco`, `alvos.cre/faz/ama` | O alvo do fim do ciclo e os três eixos da faixa |
| `series[]` | As séries da faixa: `ano`, `numero`, `titulo`, `ideia_sintese`, `versiculo`, `ancora` (Páscoa, Natal ou `null`), `inicio`, `fim`, `mensagem_abertura` |
| `ministracoes[]` | Cada domingo: `data`, `titulo`, `afirmacao`, `texto_base`, `cre`, `faz`, `ama`, `conexao_cristologica`, `para_casa`, `recursos` |

Regras rápidas:

- Datas no formato `AAAA-MM-DD`, por exemplo `2027-03-07`.
- Em `cre`, `faz` e `ama`: um texto descreve o alvo; `true` marca o eixo como trabalhado sem texto próprio; `null` mostra "Não é alvo deste domingo".
- Mantenha as aspas, vírgulas e colchetes. Se o site parar de carregar depois de uma edição, cole o arquivo em um validador de JSON para achar o erro.
- O destaque **"próximo domingo"** é calculado sozinho pela data de hoje.

## Endereços

- Início: `/#/`
- Faixa: `/#/faixa/maternal`
- Série: `/#/faixa/maternal/serie/1-2` (ano 1, série 2)

Os identificadores das faixas são `bercario`, `maternal`, `pre-primario`, `primario` e `connect`.

## Arquivos

- `index.html`: a estrutura da página
- `styles.css`: cores, fontes e layout, seguindo o manual de marca SuperKids
- `app.js`: lê o `curriculo.json` e monta as telas
- `assets/`: fontes (Poppins e Folks) e os logos e selos oficiais

## Publicar no GitHub Pages

Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`. Em alguns minutos o site fica no ar em `https://<usuário>.github.io/<repositório>/`.
