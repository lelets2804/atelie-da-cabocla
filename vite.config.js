import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Endereço público do site. Na Vercel é descoberto sozinho; para usar um domínio
// próprio (ex.: https://ateliedacabocla.com.br) defina SITE_URL nas variáveis da Vercel.
function enderecoDoSite(env) {
  const bruto =
    env.SITE_URL ||
    env.VITE_SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (env.VERCEL_URL && `https://${env.VERCEL_URL}`) ||
    ''
  return bruto.replace(/\/+$/, '')
}

// Lista as peças no banco para colocar no sitemap (se falhar, o sitemap sai só com as páginas fixas)
async function idsDosProdutos(env) {
  if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) return []
  try {
    const base = new URL(env.VITE_SUPABASE_URL.trim()).origin
    const resposta = await fetch(`${base}/rest/v1/produtos?select=id`, {
      headers: { apikey: env.VITE_SUPABASE_ANON_KEY.trim(), Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY.trim()}` },
      signal: AbortSignal.timeout(8000),
    })
    if (!resposta.ok) return []
    return (await resposta.json()).map((p) => p.id)
  } catch {
    return []
  }
}

// Gera robots.txt e sitemap.xml e completa as tags de compartilhamento do index.html
function arquivosDeBusca(env) {
  const site = enderecoDoSite(env)
  return {
    name: 'arquivos-de-busca',
    transformIndexHtml(html) {
      let supabase
      try {
        supabase = new URL(env.VITE_SUPABASE_URL.trim()).origin
      } catch {
        supabase = ''
      }
      return html
        .replaceAll('__SITE_URL__', site)
        .replace('<!-- preconnect-supabase -->', supabase ? `<link rel="preconnect" href="${supabase}" crossorigin />` : '')
    },
    async generateBundle() {
      const robots = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /conta',
        'Disallow: /checkout',
        'Disallow: /entrar',
        'Disallow: /redefinir-senha',
        site ? `\nSitemap: ${site}/sitemap.xml` : '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` })

      if (!site) {
        this.warn('SITE_URL não definido: sitemap.xml não foi gerado (na Vercel ele é gerado sozinho).')
        return
      }
      const hoje = new Date().toISOString().slice(0, 10)
      const paginas = [
        { loc: '/', prioridade: '1.0' },
        { loc: '/produtos', prioridade: '0.9' },
        ...(await idsDosProdutos(env)).map((id) => ({ loc: `/produto/${id}`, prioridade: '0.8' })),
        { loc: '/privacidade', prioridade: '0.2' },
      ]
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        paginas
          .map((p) => `  <url><loc>${site}${p.loc}</loc><lastmod>${hoje}</lastmod><priority>${p.prioridade}</priority></url>`)
          .join('\n') +
        '\n</urlset>\n'
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  return {
    plugins: [react(), tailwindcss(), arquivosDeBusca(env)],
    build: {
      rolldownOptions: {
        output: {
          // Bibliotecas grandes em arquivos separados: o navegador guarda e não baixa de novo
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
              { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
              { name: 'animacoes', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
            ],
          },
        },
      },
    },
  }
})