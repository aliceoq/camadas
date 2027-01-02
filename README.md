# Camadas

Sua foto em aquarela, camada por camada. O programa pinta a foto e mostra o passo a passo para pintar. Tudo roda no navegador: a foto não sai do aparelho, e não há servidor nem serviço pago.

- Página: https://aliceoq.github.io/camadas/
- Explicação: https://aliceoq.github.io/camadas/como-funciona.html

## Rodar no computador

Precisa do [Node.js](https://nodejs.org/). Não há nada para instalar.

```
node servidor.mjs
```

Depois abra http://localhost:8124/camadas/

## O que tem em cada arquivo

| Arquivo | O que faz |
| --- | --- |
| `index.html` | a página que pinta |
| `como-funciona.html` | a página que explica |
| `trabalho.js` | roda os modelos e chama a pintura, sem travar a tela |
| `guardado.js` | guarda as três últimas pinturas no aparelho |
| `solta.js` | pinta uma flor em destaque |
| `cena.js` | pinta paisagens, casas e retratos |
| `nucleo.js` | água, tinta e textura do papel |
| `preparo.js` | limpa a foto e acha sombras e flores antes de pintar cenas |
| `contorno.js` | faz o desenho a lápis da pintura detalhada |
| `desenho.js` e `decalque.js` | decidem quais linhas entram no lápis das cenas |
| `plano.js` | troca a miudeza por planos de cor, na pintura solta |
| `tijolo.js` e `pelucia.js` | acham parede de tijolo e pelúcia, para simplificar a textura |
| `linhas.js` | transforma as linhas da foto em traços de lápis |
| `modelos/` | modelos que acham as partes e as linhas |
| `motor/` | programa que roda os modelos no navegador |
| `estilo/` | cópia do [design system Pôr do sol](https://aliceoq.github.io/design-system/) e `papel.css`, com o visual de papel deste site |
| `visual/` | papel, nome e desenhos em aquarela, feitos com o `nucleo.js` |

## Opções no endereço

- `?semente=12` muda o sorteio das manchas
- `?motor=processador` não usa a placa de vídeo

## Licenças de terceiros

- [SAM 2.1](https://github.com/facebookresearch/sam2), da Meta: Apache 2.0. Modelo tiny em ONNX (fp16 e int8), da [onnx-community](https://huggingface.co/onnx-community/sam2.1-hiera-tiny-ONNX). Texto em `licencas/SAM2-Apache-2.0.txt`.
- [TEED](https://github.com/xavysp/TEED), de Xavier Soria Poma: MIT. Convertido para ONNX. Texto em `licencas/TEED-MIT.txt`.
- [ONNX Runtime](https://github.com/microsoft/onnxruntime), da Microsoft: MIT. Texto em `motor/LICENSE`.
