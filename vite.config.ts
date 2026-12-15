import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Tag do Google (Google Ads) e conversão de clique no WhatsApp, pedidas pela agência para todas as páginas.
// Fica aqui, e não em cada HTML, para que toda página (inclusive as futuras) receba o mesmo código.
const GOOGLE_ADS_ID = 'AW-18472937403';
const WHATSAPP_CONVERSION = `${GOOGLE_ADS_ID}/ZfeICPu70skdELvPyuhE`;

// Modo de consentimento (LGPD): o Google recebe "negado" até o aceite no banner de cookies;
// quem já aceitou em outra visita entra liberado. src/lib/tracking.ts atualiza o estado no aceite.
// A conversão vale para qualquer link de WhatsApp e para elementos marcados com data-wa-conversion
// (o botão do formulário, que abre o WhatsApp por script).
const googleTag = `
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      (function () {
        var c = null;
        try { c = JSON.parse(localStorage.getItem('salet.consent.v1')); } catch (e) {}
        var ads = c && c.marketing ? 'granted' : 'denied';
        gtag('consent', 'default', {
          ad_storage: ads,
          ad_user_data: ads,
          ad_personalization: 'denied',
          analytics_storage: c && c.analytics ? 'granted' : 'denied'
        });
      })();
      gtag('js', new Date());
      gtag('config', '${GOOGLE_ADS_ID}');
    </script>
    <!-- Conversão no clique do WhatsApp -->
    <script>
      document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href*="wa.me"], a[href*="whatsapp"], [data-wa-conversion]');
        if (link && typeof gtag === 'function') {
          gtag('event', 'conversion', {'send_to': '${WHATSAPP_CONVERSION}'});
        }
      });
    </script>`;

function googleTagPlugin(): Plugin {
  return {
    name: 'google-tag',
    transformIndexHtml(html) {
      const charset = '<meta charset="UTF-8" />';
      if (!html.includes(charset)) throw new Error('google-tag: <meta charset="UTF-8" /> não encontrado no HTML');
      return html.replace(charset, charset + googleTag);
    },
  };
}

// Multi-página: a página de links fica na raiz (bio do Instagram) e cada landing tem seu próprio HTML.
export default defineConfig({
  plugins: [googleTagPlugin(), react()],
  build: {
    rollupOptions: {
      input: {
        links: resolve(__dirname, 'index.html'),
        face: resolve(__dirname, 'face/index.html'),
        corporal: resolve(__dirname, 'corporal/index.html'),
        privacidade: resolve(__dirname, 'privacidade/index.html'),
      },
    },
  },
});
