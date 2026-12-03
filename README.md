# Zani Imóveis

Site de imobiliária para **São Gabriel da Palha (ES)**: busca de imóveis para comprar ou alugar, com lista lateral e mapa interativo da cidade.

> **Dados de demonstração.** As ruas, os bairros, as escolas, os hospitais e as praças são reais (OpenStreetMap). Os imóveis, os números das casas, os preços, as descrições e as fotos são fictícios.

## O que o site faz

- Lista de imóveis (35% da tela) e mapa da cidade (65%), com marcadores de preço.
- Busca por rua ou bairro, comprar/alugar, filtros de preço, quartos, banheiros, vagas, tipo e área, e ordenação.
- A lista acompanha a área visível do mapa.
- Página de cada imóvel com galeria de fotos, arredores e imóveis semelhantes.
- Favoritos, comparação de até 3 imóveis e agendamento de visita (simulado), salvos no navegador.
- Camadas no mapa: escolas, hospitais, praças e rodoviária.
- Funciona no computador e no celular.

## Como abrir

Abra o arquivo `bundle.html` no navegador. É preciso estar com internet (mapa, fotos e fontes vêm de fora).

## Como alterar e gerar de novo

Requer Node.js 20+ e pnpm.

```bash
pnpm install
pnpm exec parcel build index.html --dist-dir dist --no-source-maps
pnpm exec html-inline dist/index.html > bundle.html
```

O código fica em `src/`: dados em `src/data`, telas em `src/components`.

## Créditos

- Mapa: © colaboradores do OpenStreetMap
- Fotos ilustrativas: Unsplash
- Feito com React, Tailwind CSS, shadcn/ui e Leaflet
