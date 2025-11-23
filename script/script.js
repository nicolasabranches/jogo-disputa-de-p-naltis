// =======================================================
// ETAPA 11: LÓGICA COMPLETA - 10 TURNOS (CHUTE E DEFESA)
// Inclui: NOME DO JOGADOR, LÓGICA DE CHANCE E ANIMAÇÃO DA BOLA
// =======================================================

// 1. Elementos do DOM
const golGrid = document.getElementById('gol-grid');
const posicoes = document.querySelectorAll('.posicao');
const btnIniciar = document.getElementById('iniciar-jogo');
const goleiroDiv = document.getElementById('goleiro');
const feedbackMensagem = document.getElementById('feedback-mensagem');
const historicoLista = document.getElementById('historico-lista');
const bolaDiv = document.getElementById('bola'); // Novo elemento

const jogadorScoreElement = document.getElementById('jogador-score');
const cpuScoreElement = document.getElementById('cpu-score');
const roundInfoElement = document.getElementById('round-info');

// 2. Estrutura de Dados (ARRAY e OBJETO)
let historicoPartida = []; // Array de Objetos
const posicoesGol = ['TL', 'TM', 'TR', 'ML', 'MM', 'MR', 'BL', 'BM', 'BR'];

// 3. Estado do Jogo
let placar = { jogador: 0, cpu: 0 };
let roundAtual = 0;
const MAX_ROUNDS = 10; // Total de turnos (5 Chutes + 5 Defesas)
let isGameActive = false;
let isPlayerTurn = true; // true = Jogador chuta/defende; false = CPU chuta

// Nova Variável de Estado
let nomeJogador = "JOGADOR"; 

// 4. Funções de Suporte

/**
 * Pede o nome do jogador no início do jogo.
 */
function pedirNomeJogador() {
    const nome = prompt("Digite seu nome para iniciar a partida:");
    if (nome && nome.trim() !== "") {
        nomeJogador = nome.trim().toUpperCase();
    } else {
        nomeJogador = "JOGADOR";
    }
    jogadorScoreElement.textContent = `${nomeJogador}: ${placar.jogador}`;
}

/**
 * Atualiza o placar e a informação da rodada na tela.
 */
function atualizarPlacar() {
    // Atualiza o nome após o prompt
    jogadorScoreElement.textContent = `${nomeJogador}: ${placar.jogador}`; 
    cpuScoreElement.textContent = `CPU: ${placar.cpu}`;
    roundInfoElement.textContent = `RODADA: ${Math.ceil(roundAtual / 2)} / 5 (T${roundAtual})`;
}

/**
 * Sorteia uma posição aleatória do gol.
 */
function sortearPosicao() {
    const indice = Math.floor(Math.random() * posicoesGol.length);
    return posicoesGol[indice];
}

/**
 * Renderiza o elemento no histórico de jogadas.
 */
function renderizarHistorico(jogada) {
    const li = document.createElement('li');
    li.classList.add('historico-item');
    
    let label;
    if (jogada.chutador === nomeJogador) {
        label = `Chute (R${jogada.round / 2}):`;
    } else {
        label = `Defesa (R${(jogada.round - 1) / 2}):`;
    }

    li.textContent = `${label} ${jogada.resultado} (${jogada.posicao})`;
    
    if (jogada.resultado === 'Gol') {
        li.style.color = 'limegreen';
    } else {
        li.style.color = 'tomato';
    }
    
    historicoLista.prepend(li);
}

/**
 * Habilita ou desabilita as áreas de chute/defesa.
 */
function habilitarInteracao(habilitar) {
    posicoes.forEach(posicao => {
        posicao.style.pointerEvents = habilitar ? 'auto' : 'none';
        posicao.style.opacity = habilitar ? '0.1' : '0.05';
    });
}

/**
 * Exibe a mensagem de feedback com animação.
 */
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

// 5. Lógica Principal do Jogo

/**
 * Inicia ou reseta o jogo.
 */
function iniciarJogo() {
    pedirNomeJogador(); // Pede o nome do jogador
    
    placar = { jogador: 0, cpu: 0 };
    roundAtual = 1;
    historicoPartida = [];
    isGameActive = true;
    isPlayerTurn = true; // Começa chutando

    atualizarPlacar();
    historicoLista.innerHTML = '';
    feedbackMensagem.style.opacity = '0';
    btnIniciar.disabled = true;

    // Inicia o primeiro turno: Chute do Jogador
    prepararChuteJogador();
}

/**
 * Prepara o campo para o Jogador chutar.
 */
function prepararChuteJogador() {
    isPlayerTurn = true;
    habilitarInteracao(true);
    // Move o goleiro para o centro e esconde a bola (se visível)
    goleiroDiv.className = 'goleiro'; 
    bolaDiv.classList.remove('bola-chute');
    bolaDiv.style.opacity = '0';

    exibirFeedback(`Rodada ${Math.ceil(roundAtual / 2)}: ${nomeJogador}, ESCOLHA SEU CHUTE!`, false);
    feedbackMensagem.style.color = 'yellow';
}

/**
 * Prepara o campo para o Jogador defender.
 */
function prepararDefesaJogador() {
    isPlayerTurn = false;
    habilitarInteracao(true);
    goleiroDiv.className = 'goleiro';
    bolaDiv.classList.remove('bola-chute');
    bolaDiv.style.opacity = '0';

    exibirFeedback(`Rodada ${Math.ceil(roundAtual / 2)}: ${nomeJogador}, ESCOLHA SUA DEFESA!`, false);
    feedbackMensagem.style.color = 'cyan';
}

/**
 * Lógica quando o Jogador Clica (Chutar ou Defender).
 */
function processarAcaoJogador(posicaoAcao) {
    habilitarInteracao(false);

    if (isPlayerTurn) {
        // JOGADOR CHUTA (CPU DEFENDE)
        processarChute(posicaoAcao);
    } else {
        // JOGADOR DEFENDE (CPU CHUTA)
        processarDefesa(posicaoAcao);
    }
}

/**
 * Lógica do Chute do Jogador (Ação do Jogador).
 */
function processarChute(posicaoChute) {
    // 1. Sorteia a defesa da CPU
    const posicaoDefesa = sortearPosicao();

    // 2. Animação da bola
    bolaDiv.style.opacity = '1';
    bolaDiv.classList.add('bola-chute'); 

    // 3. Move o goleiro (Manipulação de CSS via JS para Transição)
    goleiroDiv.className = 'goleiro'; 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto;

    // 4. Lógica de CHANCE DE DEFESA: 
    // Se a posição for a mesma, há 80% de chance de defesa e 20% de chance de erro (gol).
    if (posicaoChute === posicaoDefesa) {
        if (Math.random() < 0.80) { // 80% de chance de defesa
            resultado = 'Defesa';
            pontuacao = 0;
            feedbackTexto = 'DEFENDEU!';
            goleiroDiv.classList.add('defesa-animada');
        } else { // 20% de chance de erro do goleiro (Gol)
            resultado = 'Gol';
            pontuacao = 1;
            feedbackTexto = 'GOL!';
        }
    } else {
        // Posições diferentes = GOL
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL!';
    }
    
    // 5. Atualiza placar
    placar.jogador += pontuacao;
    
    registrarJogada(nomeJogador, posicaoChute, posicaoDefesa, resultado, pontuacao);

    exibirFeedback(feedbackTexto, resultado === 'Gol');
    
    setTimeout(passarProximoTurno, 1500); 
}

/**
 * Lógica da Defesa do Jogador (Ação do Jogador).
 */
function processarDefesa(posicaoDefesa) {
    // 1. Sorteia o chute da CPU
    const posicaoChuteCPU = sortearPosicao();

    // 2. Animação da bola
    bolaDiv.style.opacity = '1';
    bolaDiv.classList.add('bola-chute'); 

    // 3. Move o goleiro (o jogador escolheu a defesa)
    goleiroDiv.className = 'goleiro'; 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto;

    // 4. Compara Posições
    if (posicaoChuteCPU === posicaoDefesa) {
        resultado = 'Defesa';
        pontuacao = 0;
        feedbackTexto = 'DEFENDEU!';
        goleiroDiv.classList.add('defesa-animada');
    } else {
        // GOL da CPU
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL DA CPU!';
    }
    
    // 5. Atualiza placar da CPU
    placar.cpu += pontuacao;

    registrarJogada('CPU', posicaoChuteCPU, posicaoDefesa, resultado, pontuacao);
    
    exibirFeedback(feedbackTexto, resultado !== 'Defesa'); // Gol da CPU ou Defesa
    
    setTimeout(passarProximoTurno, 1500); 
}

/**
 * Registra a jogada no Array de Objetos.
 */
function registrarJogada(chutador, posicaoChute, posicaoDefesa, resultado, pontuacao) {
    const novaJogada = {
        round: roundAtual,
        chutador: chutador,
        posicao: posicaoChute,
        defesa: posicaoDefesa,
        resultado: resultado,
        pontuacao: pontuacao
    };
    historicoPartida.push(novaJogada); // Adiciona Objeto ao Array
    renderizarHistorico(novaJogada);
}

// 6. Fluxo do Jogo

/**
 * Avança para o próximo turno (chute/defesa).
 */
function passarProximoTurno() {
    goleiroDiv.className = 'goleiro';
    feedbackMensagem.style.opacity = '0';
    roundAtual++;
    atualizarPlacar();

    if (roundAtual > MAX_ROUNDS) {
        finalizarJogo();
        return;
    }

    // Alterna entre Chute e Defesa
    if (roundAtual % 2 !== 0) {
        // Rodada 1, 3, 5, 7, 9 (Chute do Jogador)
        prepararChuteJogador();
    } else {
        // Rodada 2, 4, 6, 8, 10 (Defesa do Jogador)
        prepararDefesaJogador();
    }
}

/**
 * Finaliza o jogo e mostra o resultado.
 */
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


// 7. Event Listeners (Eventos: Clique)
btnIniciar.addEventListener('click', iniciarJogo); 

golGrid.addEventListener('click', (event) => { 
    if (!isGameActive) return;
    
    const posicaoClicada = event.target.dataset.posicao;

    if (posicaoClicada) {
        processarAcaoJogador(posicaoClicada);
    }
});


// 8. Inicialização (Ao carregar a página)
document.addEventListener('DOMContentLoaded', () => {
    roundAtual = 0; 
    atualizarPlacar();
    habilitarInteracao(false);
});