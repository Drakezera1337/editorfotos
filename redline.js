// Modelo "Redline" da arte 9x16, com as mesmas medidas do redline.py do PC.
// Fonte: Barlow Condensed (Google Fonts), parecida com a Bahnschrift condensada usada no PC.
const Redline = (() => {
  const W = 1080, H = 1920;
  const FOTO = [180, 520, 720, 960]; // x, y, largura, altura (3:4)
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
    if (o.logo) ctx.drawImage(o.logo, 58, 246, Math.round(o.logo.width * 150 / o.logo.height), 150);
    const cond = (o.condicao ?? CONDICOES[0]).trim();
    if (cond && !cond.startsWith('(')) {
      ctx.font = fonte(32);
      const larg = Math.max(160, Math.round(ctx.measureText(cond).width) + 60);
      retangulo(ctx, W - MARGEM - larg, 300, W - MARGEM, 352, 26);
      ctx.strokeStyle = VERMELHO;
      ctx.lineWidth = 3;
      ctx.stroke();
      texto(ctx, cond, W - MARGEM - larg / 2, 327, { alinhar: 'center', base: 'middle' });
    }

    // nome do produto com um traço vermelho embaixo
    const nome = (o.produto ?? '').trim().toUpperCase();
    if (nome) {
      caber(ctx, nome, W - 2 * MARGEM, 76, 40);
      texto(ctx, nome, MARGEM, 404);
      ctx.fillStyle = VERMELHO;
      ctx.fillRect(MARGEM, 486, 100, 6);
    }

    // foto 3:4 com moldura e sombra
    const [fx, fy, fw, fh] = FOTO;
    comSombra(ctx, 60, 0.67, () => {
      ctx.fillStyle = '#3c3c44';
      retangulo(ctx, fx - 3, fy - 3, fx + fw + 3, fy + fh + 3, 28);
      ctx.fill();
    });
    ctx.save();
    retangulo(ctx, fx, fy, fx + fw, fy + fh, 26);
    ctx.clip();
    if (o.foto) cobrir(ctx, o.foto, fx, fy, fw, fh, o.zoom ?? 1, o.dx ?? 0.5, o.dy ?? 0.5);
    else { ctx.fillStyle = '#1f2937'; ctx.fillRect(fx, fy, fw, fh); }
    ctx.restore();

    // card vermelho de preço, por cima da base da foto
    const y0 = 1370, y1 = 1530;
    comSombra(ctx, 48, 0.75, () => {
      ctx.fillStyle = VERMELHO;
      retangulo(ctx, MARGEM, y0, W - MARGEM, y1, 22);
      ctx.fill();
    });
    const aVista = Arte.formatarReais(o.aVista);
    const parcela = `${Arte.PARCELAS}x ${Arte.formatarReais(Arte.calcularParcela(o.aVista))}`;
    ctx.font = fonte(30);
    texto(ctx, 'À VISTA', 112, y0 + 24, { cor: ROSA });
    caber(ctx, aVista, 470, 92);
    texto(ctx, aVista, 108, y0 + 60);
    ctx.strokeStyle = '#ff8c96';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(600, y0 + 28);
    ctx.lineTo(600, y1 - 28);
    ctx.stroke();
    ctx.font = fonte(30);
    texto(ctx, 'OU NO CARTÃO', 636, y0 + 24, { cor: ROSA });
    caber(ctx, parcela, 340, 64);
    texto(ctx, parcela, 636, y0 + 66);

    // selos
    const espaco = 14, larg = (W - 2 * MARGEM - espaco * (SELOS.length - 1)) / SELOS.length;
    let x = MARGEM;
    for (const s of SELOS) {
      retangulo(ctx, x, 1550, x + larg, 1606, 14);
      ctx.fillStyle = CARD;
      ctx.fill();
      ctx.strokeStyle = '#373740';
      ctx.lineWidth = 2;
      ctx.stroke();
      check(ctx, x + 30, 1578, 14, VERMELHO, CARD);
      caber(ctx, s, larg - 64, 28, 18, 600);
      texto(ctx, s, x + 52, 1579, { base: 'middle' });
      x += larg + espaco;
    }

    // chamada para ação: texto com duas setas vermelhas para baixo
    ctx.font = fonte(64);
    texto(ctx, CTA, W / 2, 1670, { alinhar: 'center', base: 'middle' });
    ctx.strokeStyle = VERMELHO;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const y = 1712 + i * 22;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 34, y);
      ctx.lineTo(W / 2, y + 18);
      ctx.lineTo(W / 2 + 34, y);
      ctx.stroke();
    }
  }

  return { W, H, FOTO, CONDICOES, carregar, montar };
})();
