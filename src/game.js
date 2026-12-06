import './style.css';
import { createScene } from './scene3d.js';

const app = document.querySelector('#app');
let state = { phase: 0, goals: 0, xp: 0, rating: 6.0, selected: false, career: false };

app.innerHTML = `
  <header class="topbar"><div class="brand"><span class="brand-mark">V</span><div><b>VÁRZEA</b><small>CARREIRA • TEMPORADA 1</small></div></div><button class="profile" aria-label="Perfil">VN</button></header>
  <main class="layout">
    <section class="hero-panel"><div class="match-head"><span class="live-dot"></span><span>CAPÍTULO 01 · ESTREIA</span><span class="match-time">72:14</span></div>
      <div class="score"><div><small>AURORA FC</small><b>1</b></div><i>—</i><div><small>PORTO AZUL</small><b id="awayScore">0</b></div></div>
      <div id="scene" class="scene" aria-label="Campo de futebol 3D. Arraste a bola para o jogador indicado, depois para o gol."></div>
      <div class="field-hint" id="hint">ARRASTE A BOLA ATÉ O COMPANHEIRO DESTACADO</div>
      <div class="controls-row"><span>✦ <b id="rating">6.0</b> NOTA</span><span>⚡ <b id="xp">0</b> XP</span><button id="restart">REINICIAR JOGADA ↻</button></div>
    </section>
    <aside class="side-panel"><div class="season-tag">SUA JORNADA</div><div class="avatar">VN</div><h1>Nova promessa</h1><p class="muted">Ponta · 18 anos</p><div class="progress-wrap"><div class="progress-label"><span>NÍVEL 01</span><span id="progressText">0 / 100 XP</span></div><div class="progress"><i id="progress"></i></div></div><div class="career-card"><small>PRÓXIMO OBJETIVO</small><b>Conquiste seu espaço no time</b><span>Complete jogadas para ganhar experiência</span></div><button class="career-button" id="career">VER CARREIRA <span>↗</span></button><div class="side-foot">ELENCOS FICTÍCIOS · PROTÓTIPO</div></aside>
  </main>
  <footer><span>© 2026 VÁRZEA</span><span>PROTÓTIPO DE JOGO · WEBGL</span></footer>`;

const hint = document.querySelector('#hint');
const scene = createScene(document.querySelector('#scene'), {
  onAction: (result) => {
    if (result === 'pass') {
      state.phase = 1; state.xp += 25; state.rating = Math.min(10, state.rating + .3);
      hint.textContent = 'BOA! AGORA FINALIZE NA DIREÇÃO DO GOL';
    } else if (result === 'goal') {
      state.phase = 0; state.goals += 1; state.xp += 50; state.rating = Math.min(10, state.rating + .7);
      document.querySelector('#awayScore').textContent = String(state.goals);
      hint.textContent = 'GOOOOL! JOGADA COMPLETA · +50 XP';
    } else {
      hint.textContent = 'A DEFESA CHEGOU! TENTE OUTRA VEZ';
    }
    updateUI();
  }
});
function updateUI() {
  document.querySelector('#xp').textContent = state.xp;
  document.querySelector('#rating').textContent = state.rating.toFixed(1);
  document.querySelector('#progressText').textContent = `${state.xp % 100} / 100 XP`;
  document.querySelector('#progress').style.width = `${state.xp % 100}%`;
}
document.querySelector('#restart').addEventListener('click', () => {
  state.phase = 0; hint.textContent = 'ARRASTE A BOLA ATÉ O COMPANHEIRO DESTACADO'; scene.reset();
});
document.querySelector('#career').addEventListener('click', () => {
  state.career = !state.career;
  hint.textContent = state.career ? `JORNADA: ${state.goals} GOLS · ${state.xp} XP · NOTA ${state.rating.toFixed(1)}` : 'ARRASTE A BOLA ATÉ O COMPANHEIRO DESTACADO';
});
window.addEventListener('beforeunload', () => scene.dispose());
