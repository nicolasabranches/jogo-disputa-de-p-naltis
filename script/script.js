// =======================================================
// ETAPA 12: AJUSTES FINOS (9 TRAJETÓRIAS, GOLEIRO MAIOR)
// =======================================================

// 1. Elementos do DOM
const golGrid = document.getElementById('gol-grid');
const posicoes = document.querySelectorAll('.posicao');
const btnIniciar = document.getElementById('iniciar-jogo');
const goleiroDiv = document.getElementById('goleiro');
const feedbackMensagem = document.getElementById('feedback-mensagem');
const historicoLista = document.getElementById('historico-lista');
const bolaDiv = document.getElementById('bola');

const jogadorScoreElement = document.getElementById('jogador-score');
const cpuScoreElement = document.getElementById('cpu-score');
const roundInfoElement = document.getElementById('round-info');

// 2. Estrutura de Dados
let historicoPartida = [];
const posicoesGol = ['TL', 'TM', 'TR', 'ML', 'MM', 'MR', 'BL', 'BM', 'BR'];

// 3. Estado do Jogo
let placar = { jogador: 0, cpu: 0 };
let roundAtual = 0;
const MAX_ROUNDS = 10;
let isGameActive = false;
let isPlayerTurn = true;
let nomeJogador = "JOGADOR"; 

// 4. Funções de Suporte (Sem Alterações)
function pedirNomeJogador() {
    const nome = prompt("Digite seu nome para iniciar a partida:");
    if (nome && nome.trim() !== "") {
        nomeJogador = nome.trim().toUpperCase();
    } else {
        nomeJogador = "JOGADOR";
    }
    jogadorScoreElement.textContent = `${nomeJogador}: ${placar.jogador}`;
}

function atualizarPlacar() {
    jogadorScoreElement.textContent = `${nomeJogador}: ${placar.jogador}`; 
    cpuScoreElement.textContent = `CPU: ${placar.cpu}`;
    roundInfoElement.textContent = `RODADA: ${Math.ceil(roundAtual / 2)} / 5 (T${roundAtual})`;
}

function sortearPosicao() {
    const indice = Math.floor(Math.random() * posicoesGol.length);
    return posicoesGol[indice];
}

function renderizarHistorico(jogada) {
    const li = document.createElement('li');
    li.classList.add('historico-item');
    
    let label = (jogada.chutador === nomeJogador) ? `Chute (R${jogada.round / 2}):` : `Defesa (R${(jogada.round - 1) / 2}):`;
    li.textContent = `${label} ${jogada.resultado} (${jogada.posicao})`;
    
    li.style.color = (jogada.resultado === 'Gol') ? 'limegreen' : 'tomato';
    
    historicoLista.prepend(li);
}

function habilitarInteracao(habilitar) {
    posicoes.forEach(posicao => {
        posicao.style.pointerEvents = habilitar ? 'auto' : 'none';
        posicao.style.opacity = habilitar ? '0.1' : '0.05';
    });
}

function exibirFeedback(texto, isGol) {
    feedbackMensagem.textContent = texto;
    feedbackMensagem.style.opacity = '1';
    feedbackMensagem.classList.remove('gol-animado');
    void feedbackMensagem.offsetWidth; 
    
    if (isGol) {
        feedbackMensagem.classList.add('gol-animado');
        feedbackMensagem.style.color = 'limegreen';
    } else {
        feedbackMensagem.style.color = 'tomato';
    }
}

// 5. Lógica Principal do Jogo (Ajustada para a nova animação da bola)

function iniciarJogo() {
    pedirNomeJogador();
    
    placar = { jogador: 0, cpu: 0 };
    roundAtual = 1;
    historicoPartida = [];
    isGameActive = true;
    isPlayerTurn = true;

    atualizarPlacar();
    historicoLista.innerHTML = '';
    feedbackMensagem.style.opacity = '0';
    btnIniciar.disabled = true;

    prepararChuteJogador();
}

function prepararChuteJogador() {
    isPlayerTurn = true;
    habilitarInteracao(true);
    goleiroDiv.className = 'goleiro';
    
    // NOVO: Remove todas as classes de chute para resetar a animação
    bolaDiv.classList.forEach(className => {
        if (className.startsWith('chute-')) {
            bolaDiv.classList.remove(className);
        }
    });
    bolaDiv.style.opacity = '0';

    exibirFeedback(`Rodada ${Math.ceil(roundAtual / 2)}: ${nomeJogador}, ESCOLHA SEU CHUTE!`, false);
    feedbackMensagem.style.color = 'yellow';
}

function prepararDefesaJogador() {
    isPlayerTurn = false;
    habilitarInteracao(true);
    goleiroDiv.className = 'goleiro';
    
    // NOVO: Remove todas as classes de chute
    bolaDiv.classList.forEach(className => {
        if (className.startsWith('chute-')) {
            bolaDiv.classList.remove(className);
        }
    });
    bolaDiv.style.opacity = '0';


    exibirFeedback(`Rodada ${Math.ceil(roundAtual / 2)}: ${nomeJogador}, ESCOLHA SUA DEFESA!`, false);
    feedbackMensagem.style.color = 'cyan';
}

function processarAcaoJogador(posicaoAcao) {
    habilitarInteracao(false);

    if (isPlayerTurn) {
        processarChute(posicaoAcao);
    } else {
        processarDefesa(posicaoAcao);
    }
}

function processarChute(posicaoChute) {
    const posicaoDefesa = sortearPosicao();

    // NOVO: Adiciona a classe de animação ESPECÍFICA para a posição
    bolaDiv.style.opacity = '1';
    bolaDiv.classList.add(`chute-${posicaoChute}`); 
    
    goleiroDiv.className = 'goleiro'; 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto;

    // Lógica de CHANCE DE DEFESA
    if (posicaoChute === posicaoDefesa) {
        if (Math.random() < 0.80) { 
            resultado = 'Defesa';
            pontuacao = 0;
            feedbackTexto = 'DEFENDEU!';
            goleiroDiv.classList.add('defesa-animada'); // Animação de "Batida"
        } else {
            resultado = 'Gol';
            pontuacao = 1;
            feedbackTexto = 'GOL!';
        }
    } else {
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL!';
    }
    
    placar.jogador += pontuacao;
    registrarJogada(nomeJogador, posicaoChute, posicaoDefesa, resultado, pontuacao);

    exibirFeedback(feedbackTexto, resultado === 'Gol');
    
    setTimeout(passarProximoTurno, 1500); 
}

function processarDefesa(posicaoDefesa) {
    const posicaoChuteCPU = sortearPosicao();

    // NOVO: Adiciona a classe de animação ESPECÍFICA para o chute da CPU
    bolaDiv.style.opacity = '1';
    bolaDiv.classList.add(`chute-${posicaoChuteCPU}`); 

    goleiroDiv.className = 'goleiro'; 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto;

    if (posicaoChuteCPU === posicaoDefesa) {
        resultado = 'Defesa';
        pontuacao = 0;
        feedbackTexto = 'DEFENDEU!';
        goleiroDiv.classList.add('defesa-animada'); // Animação de "Batida"
    } else {
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL DA CPU!';
    }
    
    placar.cpu += pontuacao;
    registrarJogada('CPU', posicaoChuteCPU, posicaoDefesa, resultado, pontuacao);
    
    exibirFeedback(feedbackTexto, resultado !== 'Defesa');
    
    setTimeout(passarProximoTurno, 1500); 
}

function registrarJogada(chutador, posicaoChute, posicaoDefesa, resultado, pontuacao) {
    const novaJogada = {
        round: roundAtual,
        chutador: chutador,
        posicao: chutador === nomeJogador ? posicaoChute : posicaoDefesa, // Posição escolhida pelo jogador
        defesa: chutador === nomeJogador ? posicaoDefesa : posicaoChute, // Posição escolhida pela CPU
        resultado: resultado,
        pontuacao: pontuacao
    };
    historicoPartida.push(novaJogada);
    renderizarHistorico(novaJogada);
}

function passarProximoTurno() {
    goleiroDiv.className = 'goleiro';
    feedbackMensagem.style.opacity = '0';
    roundAtual++;
    atualizarPlacar();

    if (roundAtual > MAX_ROUNDS) {
        finalizarJogo();
        return;
    }

    if (roundAtual % 2 !== 0) {
        prepararChuteJogador();
    } else {
        prepararDefesaJogador();
    }
}

function finalizarJogo() {
    isGameActive = false;
    btnIniciar.disabled = false;
    
    let resultadoFinal;
    if (placar.jogador > placar.cpu) {
        resultadoFinal = `${nomeJogador}, VOCÊ VENCEU!`;
        feedbackMensagem.style.color = 'gold';
    } else if (placar.jogador < placar.cpu) {
        resultadoFinal = `A CPU VENCEU. Tente novamente!`;
        feedbackMensagem.style.color = 'red';
    } else {
        resultadoFinal = "EMPATE!";
        feedbackMensagem.style.color = 'yellow';
    }
    
    exibirFeedback(resultadoFinal, true);
    habilitarInteracao(false);
}

// 7. Event Listeners
btnIniciar.addEventListener('click', iniciarJogo); 

golGrid.addEventListener('click', (event) => { 
    if (!isGameActive) return;
    
    const posicaoClicada = event.target.dataset.posicao;

    if (posicaoClicada) {
        processarAcaoJogador(posicaoClicada);
    }
});


// 8. Inicialização
document.addEventListener('DOMContentLoaded', () => {
    roundAtual = 0; 
    atualizarPlacar();
    habilitarInteracao(false);
});