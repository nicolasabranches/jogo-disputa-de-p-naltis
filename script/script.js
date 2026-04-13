// =======================================================
// DISPUTA DE PENALTIS
// =======================================================

// 1. Elementos do DOM
const golGrid = document.getElementById('gol-grid');
const posicoes = document.querySelectorAll('.posicao');
const btnIniciar = document.getElementById('iniciar-jogo');
const goleiroDiv = document.getElementById('goleiro');

// ELEMENTO DE FEEDBACK
const feedbackMensagem = document.getElementById('feedback-mensagem'); 

const historicoLista = document.getElementById('historico-lista');
const bolaDiv = document.getElementById('bola');

const jogadorScoreElement = document.getElementById('jogador-score');
const cpuScoreElement = document.getElementById('cpu-score');
const roundInfoDisplay = document.getElementById('round-info-display');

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


// FUNÇÃO DE LIMPEZA DE CLASSES DA BOLA E GOLEIRO
function resetarAnimacaoBola() {
    // Remove todas as classes de animação da bola
    bolaDiv.classList.remove('bola-animada', 'bola-gol', 'bola-defesa');
    bolaDiv.classList.forEach(className => {
        if (className.startsWith('chute-')) {
            bolaDiv.classList.remove(className);
        }
    });
    bolaDiv.style.opacity = '0';
}

function resetarGoleiro() {
    goleiroDiv.className = 'goleiro';
}


// 4. Funções de Suporte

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
    
    let rodadaDisplay = Math.ceil(roundAtual / 2);
    
    if (roundAtual > MAX_ROUNDS) {
        // Morte Súbita
        const rodadaMS = rodadaDisplay - (MAX_ROUNDS / 2);
        roundInfoDisplay.textContent = `MORTE SÚBITA: R${rodadaMS} (T${roundAtual})`;
    } else {
        // Rodadas Normais
        roundInfoDisplay.textContent = `RODADA: ${rodadaDisplay} / ${MAX_ROUNDS / 2} (T${roundAtual})`;
    }
}

function sortearPosicao() {
    const indice = Math.floor(Math.random() * posicoesGol.length);
    return posicoesGol[indice];
}

function habilitarInteracao(habilitar) {
    posicoes.forEach(posicao => {
        posicao.style.pointerEvents = habilitar ? 'auto' : 'none';
        posicao.style.opacity = habilitar ? '0.1' : '0.05';
    });
}

// Exibição de Feedback no novo quadro
function exibirFeedback(texto, tipo = 'instrucao') {
    feedbackMensagem.textContent = texto;
    feedbackMensagem.className = 'feedback-mensagem'; 
    feedbackMensagem.classList.add(tipo); 
}

function renderizarHistorico(jogada) {
    const li = document.createElement('li');
    li.classList.add('historico-item');
    
    let label;
    if (jogada.chutador === nomeJogador) {
        label = `Chute (R${Math.ceil(jogada.round / 2)}):`;
    } else { 
        label = `Defesa (R${Math.ceil(jogada.round / 2)}):`;
    }
    
    li.textContent = `${label} ${jogada.resultado} (${jogada.posicao})`;
    
    li.style.color = (jogada.resultado === 'Gol' || (jogada.resultado === 'Defesa' && jogada.chutador === nomeJogador)) ? 'limegreen' : 'tomato';
    
    historicoLista.prepend(li);
}


// 5. Lógica Principal do Jogo

function iniciarJogo() {
    pedirNomeJogador(); 
    
    placar = { jogador: 0, cpu: 0 };
    roundAtual = 1;
    historicoPartida = [];
    isGameActive = true;
    isPlayerTurn = true;

    atualizarPlacar();
    historicoLista.innerHTML = '';
    btnIniciar.disabled = true;

    prepararChuteJogador();
}

function prepararChuteJogador() {
    isPlayerTurn = true;
    habilitarInteracao(true);
    
    resetarGoleiro();
    resetarAnimacaoBola();

    const instrucao = `${nomeJogador}, é hora de CHUTAR!\nCLIQUE na área do gol onde deseja mandar a bola.`;
    exibirFeedback(instrucao, 'instrucao');
}

function prepararDefesaJogador() {
    isPlayerTurn = false;
    habilitarInteracao(true);
    
    resetarGoleiro();
    resetarAnimacaoBola();

    const instrucao = `${nomeJogador}, é hora de DEFENDER!\nCLIQUE na área do gol onde deseja PULAR.`;
    exibirFeedback(instrucao, 'instrucao');
}

function processarAcaoJogador(posicaoAcao) {
    if (!isGameActive) return;
    habilitarInteracao(false);

    if (isPlayerTurn) {
        processarChute(posicaoAcao);
    } else {
        processarDefesa(posicaoAcao);
    }
}

function processarChute(posicaoChute) {
    const posicaoDefesa = sortearPosicao();

    // 1. Inicia o movimento
    bolaDiv.classList.add('bola-animada', `chute-${posicaoChute}`); 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto, feedbackTipo, classeBolaFinal;

    if (posicaoChute === posicaoDefesa) {
        if (Math.random() < 0.80) { 
            resultado = 'Defesa';
            pontuacao = 0;
            feedbackTexto = 'DEFENDEU!';
            feedbackTipo = 'defesa';
            classeBolaFinal = 'bola-defesa'; 
        } else {
            resultado = 'Gol';
            pontuacao = 1;
            feedbackTexto = 'GOL!';
            feedbackTipo = 'gol';
            classeBolaFinal = 'bola-gol'; 
        }
    } else {
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL!';
        feedbackTipo = 'gol';
        classeBolaFinal = 'bola-gol'; 
    }
    
    placar.jogador += pontuacao;
    registrarJogada(nomeJogador, posicaoChute, posicaoDefesa, resultado, pontuacao);

    // 2. Aplica o desfecho visual (após 700ms de animação)
    setTimeout(() => {
        bolaDiv.classList.add(classeBolaFinal); 
        exibirFeedback(feedbackTexto, feedbackTipo);
    }, 700); 

    // 3. Passa para o próximo turno
    setTimeout(passarProximoTurno, 1500); 
}

function processarDefesa(posicaoDefesa) {
    const posicaoChuteCPU = sortearPosicao();

    // 1. Inicia o movimento
    bolaDiv.classList.add('bola-animada', `chute-${posicaoChuteCPU}`); 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto, feedbackTipo, classeBolaFinal;

    if (posicaoChuteCPU === posicaoDefesa) {
        resultado = 'Defesa';
        pontuacao = 0;
        feedbackTexto = 'DEFENDEU!';
        feedbackTipo = 'defesa';
        classeBolaFinal = 'bola-defesa';
    } else {
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL DA CPU!';
        feedbackTipo = 'gol';
        classeBolaFinal = 'bola-gol';
    }
    
    placar.cpu += pontuacao;
    registrarJogada('CPU', posicaoChuteCPU, posicaoDefesa, resultado, pontuacao);
    
    // 2. Aplica o desfecho visual
    setTimeout(() => {
        bolaDiv.classList.add(classeBolaFinal); 
        exibirFeedback(feedbackTexto, feedbackTipo);
    }, 700); 

    // 3. Passa para o próximo turno
    setTimeout(passarProximoTurno, 1500); 
}

function registrarJogada(chutador, posicaoChute, posicaoDefesa, resultado, pontuacao) {
    const novaJogada = {
        round: roundAtual,
        chutador: chutador,
        posicao: chutador === nomeJogador ? posicaoChute : posicaoChute, 
        defesa: chutador === nomeJogador ? posicaoDefesa : posicaoDefesa, 
        resultado: resultado,
        pontuacao: pontuacao
    };
    historicoPartida.push(novaJogada);
    renderizarHistorico(novaJogada);
}

function passarProximoTurno() {
    resetarGoleiro();
    roundAtual++;
    atualizarPlacar();

    // Condição de VERIFICAÇÃO de FIM (Morte Súbita)
    if (roundAtual > MAX_ROUNDS) {
        if (placar.jogador !== placar.cpu) {
            // Se o placar estiver desigual na Morte Súbita, o jogo termina.
            finalizarJogo();
            return;
        }
    }
    
    // Feedback de Morte Súbita contínua
    if (roundAtual > MAX_ROUNDS && placar.jogador === placar.cpu) {
        exibirFeedback(`MORTE SÚBITA CONTINUA: Placar ${placar.jogador} a ${placar.cpu}.`, 'instrucao');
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
    let feedbackTipo = 'instrucao'; 
    
    // 1. Checagem do Fim das 5 rodadas (Turno 10)
    if (roundAtual === MAX_ROUNDS && placar.jogador === placar.cpu) {
        // Empate. Inicia Morte Súbita.
        setTimeout(() => {
            exibirFeedback("EMPATE! INICIANDO MORTE SÚBITA...", 'instrucao');
            isGameActive = true; 
            habilitarInteracao(false);
            passarProximoTurno(); // Força o avanço para o Turno 11
        }, 1500);
        return; 
    }

    // 2. Resultado final
    if (placar.jogador > placar.cpu) {
        resultadoFinal = `${nomeJogador}, VOCÊ VENCEU!`;
        feedbackTipo = 'gol';
    } else { 
        resultadoFinal = `A CPU VENCEU. Tente novamente!`;
        feedbackTipo = 'defesa';
    }
    
    exibirFeedback(resultadoFinal, feedbackTipo);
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
    
    // INSTRUÇÃO INICIAL
    exibirFeedback("CLIQUE EM 'INICIAR NOVA PARTIDA' PARA COMEÇAR!", 'instrucao');
});