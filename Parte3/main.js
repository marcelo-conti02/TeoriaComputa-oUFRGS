const afn1 = {
    estados: ["q0", "q1"],
    alfabeto: ["a", "b"],
    inicial: "q0",
    finais: ["q1"],
    transicoes: {
        q0: {
            a: ["q0", "q1"],
            b: []
        },
        q1: {
            a: [],
            b: ["q1"]
        }
    }
};

const afn2 = {
    estados: ["q0", "q1", "q2"],
    alfabeto: ["a", "b"],
    inicial: "q0",
    finais: ["q2"],
    transicoes: {
        q0: {
            a: ["q0", "q1"],
            b: ["q0"]
        },
        q1: {
            a: [],
            b: ["q2"]
        },
        q2: {
            a: ["q2"],
            b: ["q2"]
        }
    }
};

const afn3 = {
    estados: ["q0", "q1", "q2", "q3"],
    alfabeto: ["a", "b"],
    inicial: "q0",
    finais: ["q3"],
    transicoes: {
        q0: {
            a: ["q1", "q2"],
            b: []
        },
        q1: {
            a: [],
            b: ["q3"]
        },
        q2: {
            a: ["q3"],
            b: []
        },
        q3: {
            a: ["q3"],
            b: ["q3"]
        }
    }
};


// Função que converte um Autômato Finito Não-Determinístico (AFN) para Autômato Finito Determinístico (AFD)
// Usa a construção por subconjuntos: cada estado do AFD representa um conjunto de estados do AFN
function convertAFNtoAFD(afn) {
    // Extrai o alfabeto do AFN de entrada
    const alfabeto = afn.alfabeto;
    
    // Copia informações do AFN que serão usadas durante a conversão
    const transicoesAFN = afn.transicoes;  // objeto com as transições do AFN: transicoesAFN[estado][simbolo] = [destinos]
    const finaisAFN = afn.finais;  // array de estados finais do AFN

    // Constantes e estruturas para armazenar o AFD resultante
    const estadoVazioAFD = 'vazio';  // nome especial para o estado vazio (quando nenhum destino existe)
    const estadoInicialAFD = afn.inicial;  // estado inicial do AFD (será transformado em string depois)
    const estadosAFD = [];  // array para armazenar todos os nomes dos estados do AFD
    const transicoesAFD = {};  // objeto para armazenar as transições do AFD: transicoesAFD[estado][simbolo] = destino
    const finaisAFD = [];  // array para armazenar os estados finais do AFD

    // Estruturas para processar os estados do AFD em ordem (algoritmo BFS)
    const queueAFD = [[estadoInicialAFD]];  // fila contendo conjuntos de estados do AFN (cada conjunto vira um estado do AFD)
    const visitadosAFD = [];  // array para rastrear quais estados já foram processados

    // Função auxiliar: converte um array de estados do AFN em um nome canônico (string) para o estado do AFD
    // Exemplo: ["q1","q0"] → "q1,q0" (representa o estado do AFD que contém tanto q1 quanto q0 do AFN)
    function nomeEstado(arr) {
        // Se o conjunto está vazio, retorna o nome reservado para o estado vazio
        if (arr.length === 0) return estadoVazioAFD;
        // Caso contrário, junta os elementos com vírgula para formar o identificador
        return arr.join(',');
    }

    // Função auxiliar: calcula a união de transições no AFN
    // Dado um conjunto de estados e um símbolo, retorna a lista de todos os destinos possíveis
    function mover(conjunto, simbolo) {
        let transicoes = [];  // array para acumular os estados de destino
        // Para cada estado no conjunto atual:
        for (let i = 0; i < conjunto.length; i++) {
            const e = conjunto[i];  // pega um estado
            // Verifica se o estado existe nas transições do AFN
            if (transicoesAFN[e]) {
                // Se existe, tenta pegar as transições para este símbolo
                if (transicoesAFN[e][simbolo]) {
                    transicoes = transicoesAFN[e][simbolo];
                } else {
                    transicoes = [];  // se o símbolo não existe, lista vazia
                }
            } else {
                transicoes = [];  // se o estado não existe, lista vazia
            }
        }
        
        return transicoes;
    }

    // Loop principal: processa cada estado do AFD (usando BFS via fila)
    while (queueAFD.length > 0) {
        // Remove o próximo conjunto de estados do AFN da fila
        const atual = queueAFD.shift();
        // Converte o conjunto em um nome para o estado do AFD
        const nomeAtual = nomeEstado(atual);
        // Se este estado já foi processado, pula para o próximo (evita reprocessar)
        if (visitadosAFD.indexOf(nomeAtual) !== -1) continue;
        // Marca este estado como visitado
        visitadosAFD.push(nomeAtual);
        // Adiciona este estado à lista de estados do AFD
        estadosAFD.push(nomeAtual);
        // Inicializa o objeto de transições para este estado (será preenchido abaixo)
        transicoesAFD[nomeAtual] = {};

        // Verifica se este estado do AFD é final
        // Um estado do AFD é final se ele contém pelo menos um estado final do AFN
        for (let i = 0; i < finaisAFN.length; i++) {
            // Se o conjunto atual contém um estado final do AFN:
            if (atual.indexOf(finaisAFN[i]) !== -1) {
                // Adiciona este estado do AFD à lista de estados finais (se não estiver já)
                if (finaisAFD.indexOf(nomeAtual) === -1) finaisAFD.push(nomeAtual);
                break;  // uma vez que encontrou um, pode parar
            }
        }

        // Para cada símbolo do alfabeto, calcula a transição do estado atual
        for (let k = 0; k < alfabeto.length; k++) {
            const simbolo = alfabeto[k];  // pega um símbolo do alfabeto
            // Calcula o novo conjunto de estados ao aplicar este símbolo
            const novoConjunto = mover(atual, simbolo);
            // Converte o novo conjunto em nome (estado do AFD)
            const nomeNovo = nomeEstado(novoConjunto);
            // Registra a transição: estado atual + símbolo → estado novo
            transicoesAFD[nomeAtual][simbolo] = nomeNovo;

            // Se o novo estado é o estado vazio (nenhum destino):
            if (nomeNovo === estadoVazioAFD) {
                // Cria o estado vazio apenas na primeira vez que ele é encontrado
                if (estadosAFD.indexOf(estadoVazioAFD) === -1 && visitadosAFD.indexOf(estadoVazioAFD) === -1) {
                    estadosAFD.push(estadoVazioAFD);  // adiciona o estado vazio
                    transicoesAFD[estadoVazioAFD] = {};  // inicializa suas transições
                    // O estado vazio sempre vai para ele mesmo (não importa o símbolo)
                    for (let s = 0; s < alfabeto.length; s++) transicoesAFD[estadoVazioAFD][alfabeto[s]] = estadoVazioAFD;
                }
            } else {  // Se o novo estado não é vazio:
                // Adiciona o novo estado à fila para ser processado depois (se não foi visitado e não está já na fila)
                if (visitadosAFD.indexOf(nomeNovo) === -1) {
                    let jaNaFila = false;  // verifica se já está na fila
                    for (let q = 0; q < queueAFD.length; q++) {
                        if (nomeEstado(queueAFD[q]) === nomeNovo) { jaNaFila = true; break; }
                    }
                    // Se não está na fila, adiciona
                    if (!jaNaFila) queueAFD.push(novoConjunto);
                }
            }
        }
    }  // Fim do loop: quando a fila fica vazia, todos os estados foram processados

    // Retorna o AFD completo com todos os seus componentes
    return {
        estados: estadosAFD,  // lista de todos os estados do AFD
        transicoes: transicoesAFD,  // transições do AFD
        finais: finaisAFD,  // estados finais do AFD
        inicial: nomeEstado([estadoInicialAFD]),  // estado inicial do AFD (convertido em string)
        alfabeto: alfabeto  // alfabeto (mantém o mesmo do AFN)
    };
}  // Fim da função convertAFNtoAFD

// Converte cada um dos AFNs de exemplo para AFD
const afd1 = convertAFNtoAFD(afn1);
const afd2 = convertAFNtoAFD(afn2);
const afd3 = convertAFNtoAFD(afn3);

// Exibe os AFDs resultantes em formato JSON
console.log('Exemplo 1: ' + JSON.stringify(afd1));
console.log('Exemplo 2: ' + JSON.stringify(afd2));
console.log('Exemplo 3: ' + JSON.stringify(afd3));
