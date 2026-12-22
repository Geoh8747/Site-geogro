# NovaPlay

Plataforma pessoal e responsiva de videoclipes. A interface adapta-se a iPhone/iOS, Android, tablets e computadores.

## O que já está implementado

- Cadastro e login com e-mail e senha.
- Sessão persistente com Supabase Auth.
- Modo de demonstração local para visualizar a interface sem configurar o Supabase (não é autenticação segura nem sincroniza entre dispositivos).
- Biblioteca de videoclipes, busca, favoritos e playlists.
- Player de vídeo, próximo/anterior, repetir, reprodução automática e retomada do progresso.
- Temas roxo, vermelho, rosa, azul, verde e laranja; modo claro/escuro.
- Layout responsivo com navegação móvel.
- Sincronização de favoritos, playlists, preferências e histórico com Supabase quando configurado.

## Abrir o projeto

1. Extraia o ZIP.
2. Abra a pasta `novaplay` no VS Code.
3. Execute `npm run dev` no terminal.
4. Abra o endereço local mostrado pelo Vite.

As dependências estão incluídas na pasta `node_modules` deste pacote para evitar instalação manual. Se o seu sistema operacional/arquitetura for diferente, rode `npm install` uma vez.

## Ativar login real e salvamento na nuvem

1. Crie um projeto em https://supabase.com.
2. Copie a Project URL e a Publishable key (ou anon key) em Project Settings → API.
3. Copie `.env.example` para um arquivo chamado `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. No painel do Supabase, abra SQL Editor e execute o conteúdo de `supabase-schema.sql`.
5. Em Authentication → URL Configuration, configure a URL local e a URL final do site.
6. Reinicie `npm run dev`.

**Importante:** sem configurar o Supabase, o app entra em modo de demonstração local. Esse modo guarda preferências e dados no navegador, mas não oferece autenticação real nem sincronização entre dispositivos. Para uso real, configure o Supabase antes de compartilhar o site.

## Adicionar seus videoclipes

Coloque os arquivos MP4 na pasta `public/videos/` usando estes nomes (ou altere os caminhos no array `clips` em `src/App.jsx`):

- `nosso-momento.mp4`
- `dias-melhores.mp4`
- `voce-sempre.mp4`
- `so-nos.mp4`
- `te-amo.mp4`
- `minha-garota.mp4`
- `pra-sempre.mp4`
- `meu-mundo.mp4`

Os cards já têm capas de demonstração. Você pode trocar as URLs `cover` em `src/App.jsx` pelas capas dos seus vídeos. Vídeos locais não estão incluídos no ZIP.

## Publicar

Execute `npm run build` e publique a pasta `dist` em um serviço de hospedagem estática (por exemplo, Vercel ou Netlify). Configure as mesmas variáveis de ambiente no painel de hospedagem e adicione o domínio em Supabase Authentication → URL Configuration.

## Inicialização rápida

- Windows: dê dois cliques em `iniciar-windows.bat`.
- macOS/Linux: execute `./iniciar-macos-linux.sh`.

Os scripts instalam os pacotes automaticamente na primeira execução e iniciam o servidor. É necessário ter Node.js LTS e acesso à internet para a instalação inicial. O ambiente em que este ZIP foi montado não conseguiu acessar o registro npm, então `node_modules` não pôde ser incluído no pacote.
