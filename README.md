# Fila Fácil

Lista de espera para restaurante, lanchonete, salão e barbearia. O dono anota quem chegou, vê a **posição** e a **previsão de espera** de cada grupo e **chama pelo WhatsApp** quando a mesa estiver pronta. Feito em HTML, CSS e JavaScript puro (sem bibliotecas), instalável como app (PWA).

## Como fica

| Fila | Hoje | Cartaz com QR Code | Ajustes |
|:-:|:-:|:-:|:-:|
| <img src="prints/fila.jpg" width="200"> | <img src="prints/hoje.jpg" width="200"> | <img src="prints/cartaz.jpg" width="200"> | <img src="prints/ajustes.jpg" width="200"> |

## O que ele faz
- **Fila:** nome, quantidade de pessoas, WhatsApp e observação (ex.: cadeirinha de bebê). Mostra posição, há quanto tempo cada grupo espera e a previsão
- **Chamar no WhatsApp:** abre a conversa com a mensagem "sua mesa está pronta" já escrita. Também há "Avisar posição", que manda a posição e a previsão assim que a pessoa entra na fila
- **Sentou / Desistiu:** tira da fila, com botão **Desfazer** para o caso de toque errado
- **Hoje:** grupos e pessoas atendidos, espera média, desistências e o movimento do dia
- **Cartaz com QR Code:** o cliente aponta a câmera, abre o WhatsApp do negócio e pede para entrar na fila. Pronto para imprimir
- **Ajustes:** nome, WhatsApp, minutos por mesa e mensagens editáveis, com {nome}, {negocio}, {pos} e {min}
- Cópia de segurança (baixar e restaurar) e dados de exemplo

## Como abrir no VS Code
1. Abra a pasta no VS Code (File > Open Folder).
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `index.html` > **Open with Live Server**.
4. Em **Ajustes**, cadastre o nome e o WhatsApp do negócio. Use "Carregar exemplos" para ver a fila cheia.

## Estrutura
```
index.html      página única do app
css/style.css   visual (inclui o cartaz para impressão)
js/data.js      regras: fila, posição, previsão, mensagens, resumo do dia
js/app.js       telas e ações
js/qr.js        gerador de QR Code (MIT, Kazuhiko Arase)
sw.js, manifest instalação como app
```

## Limites atuais
- Os dados ficam **só no aparelho** do dono (localStorage). Use a cópia de segurança.
- O cliente **não entra na fila sozinho** pelo celular dele: ele pede pelo WhatsApp e o dono cadastra. Para entrada automática e fila compartilhada entre aparelhos, o próximo passo é ligar a um banco (Supabase).
- A previsão é uma estimativa simples: posição vezes o tempo médio por mesa.

## Publicar
Ative o GitHub Pages (Settings > Pages > branch `main`, pasta raiz) ou arraste a pasta no Netlify. Ao publicar versão nova, troque `VERSION` em `sw.js`.
