# Mapa planilha → curriculo.json

Este documento descreve como a planilha **Currículo SuperKids 2027–2028** vira o arquivo `curriculo.json` que o site lê. Serve de especificação para um sistema (ou um agente do Claude) que gere o JSON a partir da planilha.

- Planilha: `1fUan6jAa6-6BtI0pMmzITf4EgwzO1YaFRDKwMAgmDzM`
- Destino: `curriculo.json`, na raiz do repositório `Edificando-em-Cristo/superkids`
- O site não tem build: é só publicar o JSON novo e ele já aparece.

## 1. Estrutura do JSON

```
{
  "_sobre": "...",                 // texto fixo de ajuda
  "versao": "2027-2028",
  "atualizado_em": "AAAA-MM-DD",   // data em que o JSON foi gerado
  "faixas": [
    {
      "id", "nome", "idade", "palavra", "ciclo", "cor", "selos",
      "marco",
      "alvos": { "cre", "faz", "ama" },
      "series": [
        {
          "ano", "numero", "titulo", "ideia_sintese", "versiculo", "ancora",
          "inicio", "fim", "mensagem_abertura",
          "ministracoes": [
            { "semana", "data", "titulo", "afirmacao", "texto_base",
              "cre", "faz", "ama", "conexao_cristologica",
              "para_casa", "recursos" }
          ]
        }
      ]
    }
  ]
}
```

## 2. Abas da planilha e faixas do JSON

A ordem do array `faixas` é a ordem em que aparecem no site.

| Ordem | Aba da planilha | `id` | `nome` | `cor` | `selos` |
|---|---|---|---|---|---|
| 1 | Berçário | `bercario` | Berçário | `#009EE3` | `["bercario"]` |
| 2 | Maternal | `maternal` | Maternal | `#FDD900` | `["k2","k3"]` |
| 3 | Pré-primário | `pre-primario` | Pré-primário | `#A6CE38` | `["k4","k5"]` |
| 4 | Primário | `primario` | Primário | `#55C5D0` | `["k6a8"]` |
| 5 | Pré-adolescentes | `connect` | Connect | `#F58345` | `["k9a12"]` |

As abas **Visão geral**, **Pontos a revisar** e **Legenda** não viram faixas. A Visão geral só fornece alguns campos (abaixo).

`id`, `cor` e `selos` são fixos da marca: não vêm da planilha. O `id` também é o endereço da faixa no site (`#/faixa/maternal`), então não deve mudar.

## 3. Campos da faixa

| Campo JSON | Origem | Regra |
|---|---|---|
| `nome` | Tabela 2 acima | Fixo. A aba "Pré-adolescentes" vira "Connect" |
| `idade` | Visão geral, tabela **Faixas**, coluna **Idade** | Só a parte antes do parêntese: "2 e 3 anos (K2 e K3)" vira "2 e 3 anos". No Berçário, usar "0 a 1 ano e 11 meses" |
| `palavra` | Visão geral › Faixas › **Palavra** | Texto como está ("Imitação") |
| `ciclo` | Visão geral › Faixas › **Ciclo** | Texto como está ("1 ano", "2 anos") |
| `marco` | Visão geral › Faixas › **O que esperamos ver** | Também está na linha 2 de cada aba, depois de "O que esperamos ver:" |
| `alvos.cre` / `alvos.faz` / `alvos.ama` | **Só no JSON** | O alvo do fim do ciclo em cada eixo. Não existe na planilha hoje. Se o sistema for gerar o JSON, preservar o valor que já está no JSON, ou criar uma área na Visão geral para isso |

## 4. Campos da série

Uma série é o conjunto de linhas de uma aba com o mesmo **Ano** + **Série nº**.

| Campo JSON | Origem | Regra |
|---|---|---|
| `ano` | Aba da faixa, coluna A **Ano** | "Anual" → `1`; "Ano 1" → `1`; "Ano 2" → `2` |
| `numero` | Coluna D **Série nº** | Número inteiro |
| `titulo` | Coluna E **Série** | Texto |
| `ideia_sintese` | Coluna F **Ideia-síntese da série** | Texto |
| `versiculo` | Visão geral, tabela **Séries de todas as faixas**, coluna **Versículo-chave** | Cruzar por Faixa + Ano + Série nº |
| `ancora` | Coluna N **Âncora** (de qualquer linha da série) | "Páscoa", "Natal" ou `null` se vazio |
| `inicio` | Coluna C **Domingo previsto** da primeira linha da série | Converter `DD/MM/AAAA` → `AAAA-MM-DD` |
| `fim` | Coluna C da última linha da série | Mesmo formato |
| `mensagem_abertura` | Coluna R **Mensagem aos pais · abertura da série** | Pegar da primeira linha da série (as outras ficam vazias) |
| `ministracoes` | Todas as linhas da série | Ver tabela 5 |

## 5. Campos da ministração

Cada linha da aba (a partir da linha 5) é uma ministração.

| Coluna | Cabeçalho | Campo JSON | Regra |
|---|---|---|---|
| A | Ano | (usado na série) | |
| B | Sem. | `semana` | Número inteiro |
| C | Domingo previsto | `data` | `DD/MM/AAAA` → `AAAA-MM-DD` |
| D | Série nº | (usado na série) | |
| E | Série | (usado na série) | |
| F | Ideia-síntese da série | (usado na série) | |
| G | Ministração | `titulo` | Texto |
| H | Afirmação (ideia-síntese) | `afirmacao` | Texto |
| I | Texto-base | `texto_base` | Texto; vazio vira `""` |
| J | Ortodoxia (crê) | `cre` | Ver regra dos eixos |
| K | Ortopraxia (faz) | `faz` | Ver regra dos eixos |
| L | Ortopatia (ama) | `ama` | Ver regra dos eixos |
| M | Conexão cristológica | `conexao_cristologica` | Texto |
| N | Âncora | (usado na série) | |
| O | Status | não vai para o site | Uso interno ("Produzida", "Proposta", "A produzir"…) |
| P | Recursos | `recursos` | Texto; vazio vira `""` |
| Q | Observações e sugestões | não vai para o site | Uso interno |
| R | Mensagem aos pais · abertura da série | (usado na série) | |
| S | Para casa · mensagem semanal | `para_casa` | Texto |

### Regra dos eixos (J, K, L)

| Valor na planilha | Valor no JSON | O que o site mostra |
|---|---|---|
| `✔` | `true` | O eixo aparece como trabalhado, sem texto próprio |
| `—` ou vazio | `null` | "Não é alvo deste domingo" |
| Qualquer texto | o próprio texto | O texto como alvo do domingo |

No Berçário, a coluna K tem sempre o texto da rotina do culto (toda ministração tem ortopraxia).

## 6. Regras gerais

- Ordenar as séries por `ano` e depois `numero`, e as ministrações por `data`.
- Pular linhas sem **Sem.** ou sem **Ministração** (linhas em branco ou de separação).
- Tirar espaços sobrando no começo e no fim dos textos.
- As datas da planilha são calculadas a partir de **Visão geral C4** (Ano 1) e **C5** (Ano 2), uma semana após a outra. Mudar essas células muda todas as datas, e o JSON precisa ser gerado de novo.
- O destaque "próximo domingo" do site é calculado pela data de hoje, não precisa de campo.
- Atualizar `atualizado_em` com a data da geração.
- Validar o JSON antes de publicar. Um erro de vírgula faz o site não carregar.

## 7. Pontos em aberto

- **Primário e Connect**: a aba Pré-adolescentes foi copiada do Primário, então hoje as duas faixas têm o mesmo conteúdo. Quando o Primário tiver séries próprias, basta preencher a aba e gerar de novo.
- **Alvos do ciclo** (`alvos`): decidir se passam a morar na planilha (sugestão: três colunas novas na tabela Faixas da Visão geral) ou continuam só no JSON.
- **Fonte da verdade**: definir se quem edita é a planilha (e o JSON é sempre gerado) ou o JSON direto. Se forem os dois, uma edição feita só no JSON se perde na próxima geração.
