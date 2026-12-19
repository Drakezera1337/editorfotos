// Modelo "Redline" da arte 9x16, com as mesmas medidas do redline.py do PC.
// Fonte: Barlow Condensed (Google Fonts), parecida com a Bahnschrift condensada usada no PC.
const Redline = (() => {
  const W = 1080, H = 1920;
  const FOTO = [72, 396, 936, 1236]; // x, y, largura, altura (de margem a margem, quase 3:4)
  const MARGEM = 72;
  const VERMELHO = '#c81d32', PRETO = '#09090d', CARD = '#19191f', BRANCO = '#f8f8fa', CINZA = '#a1a1aa', ROSA = '#ffcdd2';
  const CONDICOES = ['SEMINOVO', 'NOVO', 'LACRADO', '(sem etiqueta)'];
  const SELOS = ['3 MESES DE GARANTIA', 'ENTREGA IMEDIATA', 'ACEITO USADO NA TROCA'];
  const CTA = 'CHAME NO DIRECT'; // texto, não botão: as setas apontam para a caixa "Enviar mensagem"
  const FONTE = '"Barlow Condensed", "Arial Narrow", sans-serif';

  let pronto = null;
  function carregar() {
    // a fonte vem do Google Fonts (link no index.html); sem internet cai na fonte do sistema
    return pronto ??= Promise.all([
      document.fonts.load(`700 40px "Barlow Condensed"`), document.fonts.load(`600 40px "Barlow Condensed"`),
    ]).catch(() => {});
  }

  const fonte = (tam, peso = 700) => `${peso} ${tam}px ${FONTE}`;

  // Maior fonte (até `tam`) em que o texto cabe na largura
  function caber(ctx, texto, largMax, tam, minimo = 24, peso = 700) {
    while (tam > minimo) {
      ctx.font = fonte(tam, peso);
      if (ctx.measureText(texto).width <= largMax) break;
      tam -= 2;
    }
    ctx.font = fonte(tam, peso);
  }

  function texto(ctx, t, x, y, { cor = BRANCO, alinhar = 'left', base = 'top' } = {}) {
    ctx.fillStyle = cor;
    ctx.textAlign = alinhar;
    ctx.textBaseline = base;
    ctx.fillText(t, x, y);
  }

  function cobrir(ctx, foto, x0, y0, larg, alt, zoom = 1, dx = 0.5, dy = 0.5) {
    const w = foto.naturalWidth || foto.width, h = foto.naturalHeight || foto.height;
    const escala = Math.max(larg / w, alt / h) * zoom;
    const x = (w * escala - larg) * dx, y = (h * escala - alt) * dy;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(foto, x / escala, y / escala, larg / escala, alt / escala, x0, y0, larg, alt);
  }

  function retangulo(ctx, x0, y0, x1, y1, raio) {
    ctx.beginPath();
    ctx.roundRect(x0, y0, x1 - x0, y1 - y0, raio);
  }

  function comSombra(ctx, desfoque, opacidade, desenhar) {
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${opacidade})`;
    ctx.shadowBlur = desfoque;
    ctx.shadowOffsetY = 14;
    desenhar();
    ctx.restore();
  }

  function check(ctx, cx, cy, r, cor, fundo) {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = fundo;
    ctx.lineWidth = Math.max(3, r / 4);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.45, cy);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.38);
    ctx.lineTo(cx + r * 0.5, cy - r * 0.35);
    ctx.stroke();
  }

  let pequeno = null;

  /** o: { foto, aVista (centavos), produto, condicao, zoom, dx, dy, logo, fundo } */
  function montar(canvas, o) {
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    // fundo: o mosaico de videogames da loja escurecido
    // (sem ele, a própria foto bem desfocada: reduz e amplia de novo)
    ctx.fillStyle = PRETO;
    ctx.fillRect(0, 0, W, H);
    if (o.fundo) {
      cobrir(ctx, o.fundo, 0, 0, W, H);
      ctx.fillStyle = 'rgba(9,9,13,0.49)';
    } else if (o.foto) {
      pequeno ??= document.createElement('canvas');
      pequeno.width = 34; pequeno.height = 60;
      cobrir(pequeno.getContext('2d'), o.foto, 0, 0, 34, 60);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(pequeno, 0, 0, W, H);
      ctx.fillStyle = 'rgba(9,9,13,0.80)';
    }
    ctx.fillRect(0, 0, W, H);
    // brilho vermelho atrás da moldura
    ctx.save();
    ctx.translate(540, 960);
    ctx.scale(1, 0.98);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 640);
    g.addColorStop(0, 'rgba(200,29,50,0.55)');
    g.addColorStop(0.55, 'rgba(200,29,50,0.25)');
    g.addColorStop(1, 'rgba(200,29,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-540, -960, W, H);
    ctx.restore();

    // cabeçalho: logo + etiqueta de condição
    // (o Instagram cobre só o topo: nome da conta até ~y 140; a caixa "Enviar mensagem" fica fora da arte)
    if (o.logo) ctx.drawImage(o.logo, 58, 150, Math.round(o.logo.width * 128 / o.logo.height), 128);
    const cond = (o.condicao ?? CONDICOES[0]).trim();
    if (cond && !cond.startsWith('(')) {
      ctx.font = fonte(30);
      const larg = Math.max(150, Math.round(ctx.measureText(cond).width) + 56);
      retangulo(ctx, W - MARGEM - larg, 196, W - MARGEM, 244, 24);
      ctx.strokeStyle = VERMELHO;
      ctx.lineWidth = 3;
      ctx.stroke();
      texto(ctx, cond, W - MARGEM - larg / 2, 221, { alinhar: 'center', base: 'middle' });
    }

    // nome do produto com um traço vermelho embaixo
    const nome = (o.produto ?? '').trim().toUpperCase();
    if (nome) {
      caber(ctx, nome, W - 2 * MARGEM, 68, 36);
      texto(ctx, nome, MARGEM, 362, { base: 'alphabetic' });
      ctx.fillStyle = VERMELHO;
      ctx.fillRect(MARGEM, 376, 90, 6);
    }

    // foto com moldura e sombra
    const [fx, fy, fw, fh] = FOTO;
    comSombra(ctx, 60, 0.67, () => {
      ctx.fillStyle = '#3c3c44';
      retangulo(ctx, fx - 3, fy - 3, fx + fw + 3, fy + fh + 3, 30);
      ctx.fill();
    });
    ctx.save();
    retangulo(ctx, fx, fy, fx + fw, fy + fh, 28);
    ctx.clip();
    if (o.foto) cobrir(ctx, o.foto, fx, fy, fw, fh, o.zoom ?? 1, o.dx ?? 0.5, o.dy ?? 0.5);
    else { ctx.fillStyle = '#1f2937'; ctx.fillRect(fx, fy, fw, fh); }
    ctx.restore();

    // card vermelho de preço, por cima da base da foto
    const x0 = 100, x1 = W - 100, y0 = 1540, y1 = 1680, meio = 593;
    comSombra(ctx, 48, 0.75, () => {
      ctx.fillStyle = VERMELHO;
      retangulo(ctx, x0, y0, x1, y1, 22);
      ctx.fill();
    });
    const aVista = Arte.formatarReais(o.aVista);
    const parcela = `${Arte.PARCELAS}x ${Arte.formatarReais(Arte.calcularParcela(o.aVista))}`;
    ctx.font = fonte(28);
    texto(ctx, 'À VISTA', x0 + 36, y0 + 24, { cor: ROSA });
    caber(ctx, aVista, meio - x0 - 60, 78);
    texto(ctx, aVista, x0 + 32, y0 + 54);
    ctx.strokeStyle = '#ff8c96';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(meio, y0 + 24);
    ctx.lineTo(meio, y1 - 24);
    ctx.stroke();
    ctx.font = fonte(28);
    texto(ctx, 'OU NO CARTÃO', meio + 32, y0 + 24, { cor: ROSA });
    caber(ctx, parcela, x1 - meio - 56, 56);
    texto(ctx, parcela, meio + 32, y0 + 60);

    // selos
    const espaco = 14, larg = (W - 2 * MARGEM - espaco * (SELOS.length - 1)) / SELOS.length;
    let x = MARGEM;
    for (const s of SELOS) {
      retangulo(ctx, x, 1698, x + larg, 1750, 14);
      ctx.fillStyle = CARD;
      ctx.fill();
      ctx.strokeStyle = '#373740';
      ctx.lineWidth = 2;
      ctx.stroke();
      check(ctx, x + 28, 1724, 13, VERMELHO, CARD);
      caber(ctx, s, larg - 60, 27, 18, 600);
      texto(ctx, s, x + 50, 1725, { base: 'middle' });
      x += larg + espaco;
    }

    // chamada para ação: texto com duas setas vermelhas para baixo
    ctx.font = fonte(58);
    texto(ctx, CTA, W / 2, 1800, { alinhar: 'center', base: 'middle' });
    ctx.strokeStyle = VERMELHO;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const y = 1838 + i * 20;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 30, y);
      ctx.lineTo(W / 2, y + 16);
      ctx.lineTo(W / 2 + 30, y);
      ctx.stroke();
    }
  }

  return { W, H, FOTO, CONDICOES, carregar, montar };
})();
