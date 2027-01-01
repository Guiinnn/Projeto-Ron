// A cena ao fundo do site: céu, Ron em 3D e o rosto aceso no visor. Usa só o WebGL 2 do navegador.
(function (raiz) {
  const { PECAS, criarMalha, CABECA, OMBRO, LUZ } = raiz.RonModelo;

  // Matrizes 4x4 em colunas, como o WebGL espera.
  const vezes = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
  const mover = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const escalar = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const girar = (rx, ry, rz) => {
    const [a, b] = [Math.cos(rx), Math.sin(rx)], [c, d] = [Math.cos(ry), Math.sin(ry)], [e, f] = [Math.cos(rz), Math.sin(rz)];
    return vezes(new Float32Array([c, 0, -d, 0, 0, 1, 0, 0, d, 0, c, 0, 0, 0, 0, 1]), vezes(new Float32Array([1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1]), new Float32Array([e, f, 0, 0, -f, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])));
  };

  const CEU_V = `#version 300 es
  out vec2 v; void main(){ v=vec2(gl_VertexID%2*2,gl_VertexID/2*2); gl_Position=vec4(v*2.-1.,1.,1.); }`;
  // O céu é pintado uma vez numa imagem; a cada quadro só muda o clima.
  const CEU_F = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform float prop;
  float a(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
  float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(a(i),a(i+vec2(1,0)),f.x),mix(a(i+vec2(0,1)),a(i+1.),f.x),f.y); }
  float n(vec2 p){ float s=0.,k=.5; for(int i=0;i<5;i++){ s+=k*r(p); p=p*2.03+7.1; k*=.5; } return s; }
  void main(){
    vec2 p=vec2(v.x,v.y*prop);
    vec3 c=mix(vec3(.74,.82,.91),vec3(.22,.38,.61),smoothstep(.2,1.1,v.y+(.5-v.x)*.4));
    vec2 q=p-vec2(1.0,prop*.93); float d=length(q)-.6;
    c=mix(c,mix(vec3(.30,.47,.70),vec3(.62,.78,.95),smoothstep(-.7,0.,d)),smoothstep(.004,-.004,d)*.75);
    float lado=smoothstep(-.35,.75,dot(normalize(q),normalize(vec2(-.75,-.5))));
    c+=vec3(.75,.88,1.)*(exp(-abs(d)*70.)*.9+exp(-abs(d)*13.)*.38)*lado;
    float nu=n(p*vec2(1.7,3.2)+n(p*2.4)*1.1), faixa=smoothstep(.95,.4,v.y);
    c=mix(c,vec3(.90,.94,.98),smoothstep(.36,.66,nu)*faixa*.8);
    c=mix(c,vec3(.95,.88,.84),smoothstep(.5,.85,n(p*2.+9.))*faixa*.3);
    o=vec4(c+(a(v*913.)-.5)*.012,1.);
  }`;
  const COPIA_F = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D ceu; uniform vec3 clima;
  void main(){ o=vec4(texture(ceu,v).rgb*clima,1.); }`;

  const PECA_V = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 l;
  uniform mat4 M,VP; uniform vec2 desvio; out vec3 pl,pm,nm; out vec2 luz;
  void main(){ vec4 w=M*vec4(p,1.); pl=p; pm=w.xyz; nm=mat3(M)*n; luz=l; gl_Position=VP*w; gl_Position.xy+=desvio*gl_Position.w; }`;
  const PECA_F = `#version 300 es
  precision highp float; in vec3 pl,pm,nm; in vec2 luz; out vec4 o;
  uniform int tipo; uniform vec3 cor,clima,olho,centroRosto,corRosto,L; uniform sampler2D rosto; uniform float entrada;
  float a(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float r(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(a(i),a(i+vec3(1,0,0)),f.x),mix(a(i+vec3(0,1,0)),a(i+vec3(1,1,0)),f.x),f.y),mix(mix(a(i+vec3(0,0,1)),a(i+vec3(1,0,1)),f.x),mix(a(i+vec3(0,1,1)),a(i+1.),f.x),f.y),f.z); }
  float ret(vec2 p,vec2 b,float q){ vec2 d=abs(p)-b+q; return length(max(d,0.))+min(max(d.x,d.y),0.)-q; }
  // Estúdio imaginário que o visor e as mãos refletem.
  vec3 reflexo(vec3 d){
    vec3 c=mix(vec3(.10,.15,.24),vec3(.42,.56,.76),smoothstep(-.3,1.,d.y));
    c+=vec3(1.3,1.45,1.6)*smoothstep(.16,.0,ret(vec2(d.x+.62,d.y-.62),vec2(.26,.2),.12));
    c+=vec3(.6,.8,1.1)*smoothstep(.86,1.,d.x)*1.2; return c; }
  void main(){
    vec3 N=normalize(nm),V=normalize(olho-pm); float ao=luz.x,so=luz.y;
    if(tipo==0){ // tecido
      float f=r(pl*vec3(120.,60.,120.)); N=normalize(N+(vec3(r(pl*95.),r(pl*95.+5.),r(pl*95.+9.))-.5)*.10);
      vec3 b=cor*(.95+.10*f);
      float nl=dot(N,L), key=smoothstep(-.12,1.,nl)*so;
      vec3 amb=mix(vec3(.24,.26,.32),vec3(.66,.71,.80),N.y*.5+.5)*(.2+.8*ao);
      vec3 c=b*(amb*.95+vec3(1.22,1.14,1.05)*key);
      float fr=pow(1.-max(dot(N,V),0.),3.);
      c+=vec3(.55,.68,.85)*fr*(.25+.75*smoothstep(-.4,.7,dot(N,normalize(vec3(.8,.35,-.5)))))*ao*.5;
      vec3 d=centroRosto-pm; float q=dot(d,d); c+=corRosto*b*max(dot(N,normalize(d))+.15,0.)/(.3+q*3.)*.55;
      o=vec4(c*clima,1.);
    } else if(tipo==1){ // visor
      vec3 R=reflect(-V,N); float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);
      vec3 c=vec3(.012,.016,.026)+reflexo(R)*(fr*.8+.035)*mix(.35,1.,ao)*clima;
      if(pl.z>0.){ vec2 u=vec2(pl.x/1.72+.5,.5+(pl.y+.02)/.86);
        if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ vec2 borda=smoothstep(vec2(0.),vec2(.05),u)*smoothstep(vec2(1.),vec2(.95),u);
          vec4 t=texture(rosto,u); vec3 brilho=textureLod(rosto,u,4.).rgb*.16+textureLod(rosto,u,6.).rgb*.30;
          c+=(t.rgb*(1.-.12*t.a)+brilho*(1.-.75*t.a))*borda.x*borda.y; } }
      o=vec4(c,1.);
    } else { // mãos, cordões e sapatos
      float nl=max(dot(N,L),0.)*so; vec3 H=normalize(L+V); float e=tipo==2?60.:18., k=tipo==2?.5:.06;
      vec3 amb=mix(vec3(.22,.25,.32),vec3(.60,.70,.86),N.y*.5+.5)*(.3+.7*ao);
      vec3 c=cor*(amb+vec3(1.05,1.,.95)*nl)+pow(max(dot(N,H),0.),e)*k*so;
      if(tipo==2) c+=reflexo(reflect(-V,N))*.10*ao;
      o=vec4(c*clima,1.);
    }
    o.rgb=mix(o.rgb,o.rgb*o.rgb*(3.-2.*o.rgb),.25);
    o.a=entrada; o.rgb*=entrada;
  }`;

  const CINZA = [0.47, 0.475, 0.49];
  const MATERIAIS = {
    capuz: [0, CINZA], tronco: [0, CINZA], manga: [0, CINZA], barras: [0, [0.33, 0.34, 0.37]], pernas: [0, [0.075, 0.08, 0.095]],
    cordoes: [3, [0.86, 0.66, 0.52]], mao: [2, [0.05, 0.055, 0.065]], sapatos: [3, [0.90, 0.80, 0.76]], visor: [1, [0, 0, 0]],
  };

  // Como o corpo acompanha cada rosto: x abaixa a cabeça, y vira, z inclina; braço abre e vai para a frente.
  const POSES = {
    normal: { x: 0, y: 0, z: 0, abre: 0.1, frente: 0, ombro: 0, clima: [1, 1, 1] },
    piscar: { x: 0, y: 0, z: 0, abre: 0.1, frente: 0, ombro: 0, clima: [1, 1, 1] },
    feliz: { x: -0.1, y: 0, z: 0.05, abre: 0.75, frente: 0.25, ombro: 0.05, clima: [1.07, 1.05, 1.02] },
    bravo: { x: 0.17, y: 0, z: 0, abre: 0.42, frente: -0.2, ombro: 0.09, clima: [1.02, 0.86, 0.86] },
    curioso: { x: 0.02, y: 0.12, z: -0.2, abre: 0.12, frente: 0.35, ombro: 0, clima: [1, 1.02, 1.05] },
    triste: { x: 0.2, y: -0.06, z: 0.07, abre: -0.02, frente: 0.12, ombro: -0.09, clima: [0.76, 0.84, 0.97] },
    sono: { x: 0.2, y: 0.05, z: 0.13, abre: 0.02, frente: 0.05, ombro: -0.06, clima: [0.46, 0.54, 0.76] },
  };

  function criar(tela, aoFalhar) {
    const gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('Este navegador não mostra 3D.');
    function programa(v, f) {
      const p = gl.createProgram();
      for (const [tipo, texto] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    }
    const ceu = programa(CEU_V, CEU_F), copia = programa(CEU_V, COPIA_F), peca = programa(PECA_V, PECA_F);

    const vazio = gl.createVertexArray(), texCeu = gl.createTexture(), quadroCeu = gl.createFramebuffer(), texRosto = gl.createTexture();
    const filtro = (menor) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, menor); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    const folha = document.createElement('canvas'); folha.width = 1024; folha.height = 512;
    const x = folha.getContext('2d');

    let largura = 0, altura = 0;
    function ajustar() {
      const e = Math.min(2, devicePixelRatio || 1), l = Math.round(tela.clientWidth * e), a = Math.round(tela.clientHeight * e);
      if (l === largura && a === altura || !l || !a) return;
      largura = tela.width = l; altura = tela.height = a;
      const cl = l >> 1, ca = a >> 1;
      gl.bindTexture(gl.TEXTURE_2D, texCeu); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cl, ca, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); filtro(gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, quadroCeu); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texCeu, 0);
      gl.viewport(0, 0, cl, ca); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vazio); gl.useProgram(ceu.p); gl.uniform1f(ceu.u.prop, a / l); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    const malhas = {};
    let pronto = 0; // instante em que o corpo ficou pronto
    async function montarCorpo() {
      for (const [nome, p] of Object.entries(PECAS)) {
        await new Promise((r) => setTimeout(r)); // deixa a página respirar entre uma peça e outra
        const m = criarMalha(p), vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.dados, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
        [[3, 0], [3, 12], [2, 24]].forEach(([n, onde], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, onde); });
        gl.bindVertexArray(null);
        malhas[nome] = { vao, total: m.indices.length };
      }
      pronto = performance.now() / 1000;
    }
    montarCorpo().catch(aoFalhar);
    tela.addEventListener('webglcontextlost', () => aoFalhar(new Error('O celular desligou o 3D. Recarregue a página.')));

    // Molas: o corpo chega à pose com um leve balanço, sem parar de repente.
    const mola = {};
    function seguir(nome, alvo, passo, forca = 90, freio = 13) {
      const m = (mola[nome] ??= { v: alvo, d: 0 });
      for (let i = 0; i < 2; i++) { m.d += ((alvo - m.v) * forca - m.d * freio) * passo / 2; m.v += m.d * passo / 2; }
      return m.v;
    }

    const luzL = (() => { const n = Math.hypot(...LUZ); return LUZ.map((v) => v / n); })();
    // area: retângulo livre da página, em pontos da tela, onde a cabeça deve aparecer inteira.
    function desenhar({ lista, nome, m, ar, luz, area, olhar, calmo }, agora, passo) {
      ajustar();
      if (!largura) return;
      const P = POSES[nome], seg = (n, v, f, fr) => seguir(n, v, passo, f, fr), vivo = calmo ? 0 : 1;
      const clima = P.clima.map((v, i) => seg('clima' + i, v, 14, 7.5)), brilho = seg('luz', luz, 40, 13);

      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.globalAlpha = 1; x.clearRect(0, 0, 1024, 512);
      x.setTransform(8, 0, 0, 8, 0, 0); raiz.RonFace.pintar(x, lista, Math.max(0, brilho));
      gl.bindTexture(gl.TEXTURE_2D, texRosto); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha); filtro(gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);

      gl.viewport(0, 0, largura, altura); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.useProgram(copia.p); gl.bindVertexArray(vazio); gl.bindTexture(gl.TEXTURE_2D, texCeu); gl.uniform1i(copia.u.ceu, 0); gl.uniform3fv(copia.u.clima, clima); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!pronto) return;

      const resp = nome === 'sono' ? ar * 2 - 1 : Math.sin(agora * 1.7), dorme = nome === 'sono';
      const pulo = nome === 'feliz' ? Math.max(0, 2 - m.dy) * 0.075 : 0;
      const corpoY = seg('corpoY', (resp * 0.012 + pulo) * vivo, 260, 24), treme = nome === 'bravo' ? m.dx * 0.035 * vivo : 0;
      const cx = seg('cx', P.x + (dorme ? -resp * 0.045 : resp * 0.012) * vivo + (dorme ? 0 : olhar.y * 0.16));
      const cy = seg('cy', P.y + (m.olharX * 0.055 + Math.sin(agora * 0.6) * 0.03) * vivo + (dorme ? 0 : olhar.x * 0.3) + treme, 170, 16);
      const cz = seg('cz', P.z + Math.sin(agora * 0.8) * 0.012 * vivo);
      const gira = seg('gira', -0.2 + (dorme ? 0 : olhar.x * 0.12), 30, 9), tomba = seg('tomba', P.z * 0.18, 40, 10);
      const abre = seg('abre', P.abre + resp * 0.012 + pulo * 1.5, 70, 10), frente = seg('frente', P.frente, 60, 10), ombro = seg('ombro', P.ombro, 60, 11);

      // Câmera: escolhe a distância para a cabeça caber na área livre e desloca a imagem até o centro dela.
      const e = largura / tela.clientWidth, foco = 1 / Math.tan(0.24), porUnidade = Math.min(area.largura / 2.95, area.altura / 2.3) * e;
      const dist = altura * foco / (2 * porUnidade), perto = 1, longe = dist + 20;
      const VP = vezes(new Float32Array([foco * altura / largura, 0, 0, 0, 0, foco, 0, 0, 0, 0, (longe + perto) / (perto - longe), -1, 0, 0, 2 * longe * perto / (perto - longe), 0]), mover(0, -1.0, -dist));
      const desvio = [((area.x + area.largura / 2) * e / largura) * 2 - 1, 1 - ((area.y + area.altura / 2) * e / altura) * 2];

      const corpo = vezes(mover(0, corpoY, 0), girar(0, gira, tomba));
      const cabeca = vezes(corpo, vezes(mover(CABECA[0], CABECA[1] - 0.75, CABECA[2]), vezes(girar(cx, cy, cz), mover(0, 0.75, 0))));
      const braco = (l) => vezes(corpo, vezes(vezes(mover(OMBRO[0] * l, OMBRO[1] + ombro, 0), escalar(l, 1, 1)), girar(-frente, 0, abre)));
      const chao = girar(0, gira, 0);

      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(peca.p); gl.bindTexture(gl.TEXTURE_2D, texRosto);
      const u = peca.u, r = cabeca;
      gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform2fv(u.desvio, desvio); gl.uniform3fv(u.clima, clima); gl.uniform3f(u.olho, 0, 1, dist); gl.uniform3fv(u.L, luzL);
      gl.uniform3f(u.centroRosto, r[12] + r[8] * 0.85, r[13] + r[9] * 0.85, r[14] + r[10] * 0.85);
      const forca = Math.max(0, brilho) * (dorme ? 0.35 : 0.8); gl.uniform3f(u.corRosto, 0.35 * forca, 0.72 * forca, forca);
      gl.uniform1f(u.entrada, Math.min(1, (agora - pronto) / 0.7)); gl.uniform1i(u.rosto, 0);
      const peças = [['tronco', corpo], ['cordoes', corpo], ['capuz', cabeca], ['visor', cabeca], ['pernas', chao], ['barras', chao], ['sapatos', chao]];
      for (const l of [1, -1]) peças.push(['manga', braco(l)], ['mao', braco(l)]);
      for (const [n, M] of peças) {
        gl.uniform1i(u.tipo, MATERIAIS[n][0]); gl.uniform3fv(u.cor, MATERIAIS[n][1]); gl.uniformMatrix4fv(u.M, false, M);
        gl.bindVertexArray(malhas[n].vao); gl.drawElements(gl.TRIANGLES, malhas[n].total, gl.UNSIGNED_INT, 0);
      }
    }
    return { desenhar };
  }
  raiz.RonCena = { criar };
})(this);
