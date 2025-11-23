// =======================================================
// ETAPA 5: LÓGICA COMPLETA DO JOGO (JS PURO)
// Demonstração dos Requisitos: Array, Objeto, DOM, Eventos, ClassList/Style
// =======================================================

// 1. Elementos do DOM (Ligações)
const golGrid = document.getElementById('gol-grid');
const posicoes = document.querySelectorAll('.posicao');
const btnIniciar = document.getElementById('iniciar-jogo');
const goleiroDiv = document.getElementById('goleiro');
const feedbackMensagem = document.getElementById('feedback-mensagem');
const historicoLista = document.getElementById('historico-lista');

const jogadorScoreElement = document.getElementById('jogador-score');
const cpuScoreElement = document.getElementById('cpu-score');
const roundInfoElement = document.getElementById('round-info');

// 2. Estrutura de Dados (ARRAY e OBJETO)
// Array obrigatório para armazenar Objetos de jogadas.
let historicoPartida = []; 
// Array de todas as posições possíveis.
const posicoesGol = ['TL', 'TM', 'TR', 'ML', 'MM', 'MR', 'BL', 'BM', 'BR'];

// 3. Estado do Jogo
let placar = { jogador: 0, cpu: 0 };
let roundAtual = 0;
const MAX_ROUNDS = 5;
let isGameActive = false; 

// 4. Funções de Suporte

/**
 * Atualiza o placar e a informação da rodada na tela (DOM: Manipulação de Texto).
 */
function atualizarPlacar() {
    jogadorScoreElement.textContent = `JOGADOR: ${placar.jogador}`;
    cpuScoreElement.textContent = `CPU: ${placar.cpu}`;
    roundInfoElement.textContent = `RODADA: ${roundAtual} / ${MAX_ROUNDS}`;
}

/**
 * Sorteia uma posição aleatória do gol para a defesa da CPU.
 * Demonstração de Função Simples e Uso do Array.
 */
function sortearPosicaoCPU() {
    const indice = Math.floor(Math.random() * posicoesGol.length);
    return posicoesGol[indice];
}

/**
 * Renderiza um elemento no histórico de jogadas (DOM: Criar Elemento).
 * @param {Object} jogada - O Objeto da jogada a ser registrada.
 */
function renderizarHistorico(jogada) {
    // Cria o novo elemento dinamicamente (DOM: Criar)
    const li = document.createElement('li');
    li.classList.add('historico-item');
    // Acessa as propriedades do Objeto
    li.textContent = `R${jogada.round} (${jogada.chutador}): ${jogada.resultado} (${jogada.posicao})`;
    
    // Adiciona classe de estilo com base no resultado (Manipulação de CSS via JS: style)
    if (jogada.resultado === 'Gol') {
        li.style.color = 'limegreen';
    } else {
        li.style.color = 'tomato';
    }
    
    // Adiciona o elemento ao DOM
    historicoLista.prepend(li); 
}

/**
 * Habilita ou desabilita as áreas de chute (usando element.style).
 * @param {boolean} habilitar 
 */
function habilitarChutes(habilitar) {
    posicoes.forEach(posicao => {
        posicao.style.pointerEvents = habilitar ? 'auto' : 'none';
        posicao.style.opacity = habilitar ? '0.1' : '0.05';
    });
}

/**
 * Exibe a mensagem de feedback com animação (DOM e ClassList).
 * @param {string} texto 
 * @param {boolean} isGol 
 */
function exibirFeedback(texto, isGol) {
    feedbackMensagem.textContent = texto;
    feedbackMensagem.style.opacity = '1';
    
    // Demonstração de classList.remove/add
    feedbackMensagem.classList.remove('gol-animado');
    void feedbackMensagem.offsetWidth; // Força reinício da animação Keyframe
    
    if (isGol) {
        feedbackMensagem.classList.add('gol-animado'); 
    }
}

// 5. Lógica Principal do Jogo (Onde o Evento se conecta com o DOM e dados)

/**
 * Processa o chute do jogador.
 * @param {string} posicaoChute - 'TL', 'TR', etc.
 */
function processarChute(posicaoChute) {
    if (!isGameActive) return;

    habilitarChutes(false);
    
    // Decide a defesa da CPU
    const posicaoDefesa = sortearPosicaoCPU();

    // Move o goleiro (Manipulação de CSS via JS para Transição)
    goleiroDiv.className = 'goleiro'; 
    goleiroDiv.classList.add(`pulando-${posicaoDefesa}`);
    
    let resultado, pontuacao, feedbackTexto;

    // Compara Posições
    if (posicaoChute === posicaoDefesa) {
        resultado = 'Defesa';
        pontuacao = 0;
        feedbackTexto = 'DEFENDEU!';
        // Demonstração de ClassList para animação de Keyframe no goleiro
        goleiroDiv.classList.add('defesa-animada'); 
        feedbackMensagem.style.color = 'tomato';
    } else {
        resultado = 'Gol';
        pontuacao = 1;
        feedbackTexto = 'GOL!';
        feedbackMensagem.style.color = 'limegreen';
    }
    
    // 6. Atualiza o placar e registra a jogada (Objeto no Array)
    placar.jogador += pontuacao;

    // Cria o Objeto da Jogada
    const novaJogada = {
        round: roundAtual,
        chutador: 'Jogador',
        posicao: posicaoChute,
        defesa: posicaoDefesa,
        resultado: resultado,
        pontuacao: pontuacao
    };

    historicoPartida.push(novaJogada); // Adiciona Objeto ao Array
    
    // Exibe resultados
    exibirFeedback(feedbackTexto, resultado === 'Gol');
    renderizarHistorico(novaJogada);
    atualizarPlacar();
    
    // Próximo passo após a animação
    setTimeout(() => {
        finalizarRodada();
    }, 1500); 
}


// Função de Início e Reset do Jogo (Evento 'click' do botão)
function iniciarJogo() {
    placar = { jogador: 0, cpu: 0 };
    roundAtual = 1;
    historicoPartida = [];
    isGameActive = true;

    atualizarPlacar();
    historicoLista.innerHTML = ''; // Limpa o histórico (DOM: Remover)
    feedbackMensagem.style.opacity = '0';

    habilitarChutes(true);
    btnIniciar.disabled = true;
    
    feedbackMensagem.textContent = "Sua vez de Chutar!";
    feedbackMensagem.style.opacity = '1';
}

// Função que gerencia o fluxo do jogo
function finalizarRodada() {
    // 1. Volta o goleiro para o centro (DOM: Manipulação de CSS via ClassList/style)
    goleiroDiv.className = 'goleiro';
    feedbackMensagem.style.opacity = '0';
    
    // 2. Avança a rodada
    roundAtual++;

    // 3. Verifica o Fim de Jogo
    if (roundAtual > MAX_ROUNDS) {
        isGameActive = false;
        btnIniciar.disabled = false;
        
        let resultadoFinal;
        if (placar.jogador > placar.cpu) {
            resultadoFinal = "VOCÊ VENCEU A PARTIDA!";
            feedbackMensagem.style.color = 'gold';
        } else if (placar.jogador < placar.cpu) {
            resultadoFinal = "VOCÊ PERDEU A PARTIDA.";
            feedbackMensagem.style.color = 'red';
        } else {
            resultadoFinal = "EMPATE!";
            feedbackMensagem.style.color = 'yellow';
        }
        
        exibirFeedback(resultadoFinal, true);
        return;
    }

    // 4. Prepara para a próxima jogada
    feedbackMensagem.textContent = `Rodada ${roundAtual}: Sua vez de chutar!`;
    feedbackMensagem.style.opacity = '1';
    habilitarChutes(true);
}


// 7. Event Listeners (Eventos: Mínimo 2 tipos 'click')
// Evento 1: Clique no botão de Iniciar
btnIniciar.addEventListener('click', iniciarJogo); 

// Evento 2: Clique nas 9 posições do gol (DELEGATE)
golGrid.addEventListener('click', (event) => { 
    if (!isGameActive) return;
    
    // Pega a posição através do 'data-posicao' no HTML (dataset)
    const posicaoClicada = event.target.dataset.posicao;

    if (posicaoClicada) {
        processarChute(posicaoClicada);
    }
});


// Inicialização (Configuração inicial da interface)
document.addEventListener('DOMContentLoaded', () => {
    roundAtual = 0; 
    atualizarPlacar();
});