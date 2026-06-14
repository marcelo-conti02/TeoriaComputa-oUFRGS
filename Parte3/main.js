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

function convertAFNtoAFD(afn) {
    const alfabeto = afn.alfabeto;    
    const transicoesAFN = afn.transicoes;  
    const finaisAFN = afn.finais;
    const estadoVazioAFD = 'vazio'; 
    const estadoInicialAFD = afn.inicial;  
    const estadosAFD = [];  
    const transicoesAFD = {};  
    const finaisAFD = [];  
    const queueAFD = [[estadoInicialAFD]]; 
    const visitadosAFD = []; 

    // converte um conjunto de estados do AFN em um nome de estado do AFD (string)
    function stringEstadoAFD(arr) {
        if (arr.length === 0) return estadoVazioAFD;
        return arr.join(',');
    }

    // processa cada estado do AFD
    while (queueAFD.length > 0) {
        const atual = queueAFD.shift();
        const nomeAtual = stringEstadoAFD(atual);
        
        if (visitadosAFD.includes(nomeAtual)) continue;

        visitadosAFD.push(nomeAtual);
        estadosAFD.push(nomeAtual);
        transicoesAFD[nomeAtual] = {};

        // verifica se o estado do AFD é final
        for (let i = 0; i < finaisAFN.length; i++) {
            if (atual.includes(finaisAFN[i])) {
                if (!finaisAFD.includes(nomeAtual)) finaisAFD.push(nomeAtual);
                break;
            }
        }

        // para cada símbolo do alfabeto, calcula a transição do estado atual
        for (let k = 0; k < alfabeto.length; k++) {
            const simbolo = alfabeto[k];
            
            // calcula o novo conjunto de estados ao aplicar este símbolo 
            let novoConjunto = []; 

            // para cada estado no conjunto atual:
            for (let i = 0; i < atual.length; i++) {
                const e = atual[i]; 
                
                if (transicoesAFN[e] && transicoesAFN[e][simbolo]) {
                    const transicoes = transicoesAFN[e][simbolo];

                    for (let j = 0; j < transicoes.length; j++) {
                        if (!novoConjunto.includes(transicoes[j])) {
                            novoConjunto.push(transicoes[j]);
                        }
                    }
                }
            }

            // ordena para evitar duplicatas
            novoConjunto.sort();
            
            // converte o novo conjunto em string 
            const nomeNovo = stringEstadoAFD(novoConjunto);
            // registra a transição pro AFD: estado atual + símbolo = estado novo
            transicoesAFD[nomeAtual][simbolo] = nomeNovo;

            // se o novo estado é o estado vazio 
            if (nomeNovo === estadoVazioAFD) {
                if (!estadosAFD.includes(estadoVazioAFD) && !visitadosAFD.includes(estadoVazioAFD)) {
                    estadosAFD.push(estadoVazioAFD);  
                    transicoesAFD[estadoVazioAFD] = {};  
                    // o estado vazio sempre vai para ele mesmo 
                    for (let s = 0; s < alfabeto.length; s++) transicoesAFD[estadoVazioAFD][alfabeto[s]] = estadoVazioAFD;
                }
            } else { 
                // adiciona o novo estado à fila para ser processado depois
                if (!visitadosAFD.includes(nomeNovo)) {
                    let jaNaFila = false;
                    for (let q = 0; q < queueAFD.length; q++) {
                        if (stringEstadoAFD(queueAFD[q]) === nomeNovo) { jaNaFila = true; break; }
                    }
                    // se não está na fila, adiciona
                    if (!jaNaFila) queueAFD.push(novoConjunto);
                }
            }
        }
    }

    // retorna o AFD 
    return {
        estados: estadosAFD,  
        transicoes: transicoesAFD,  
        finais: finaisAFD,  
        inicial: stringEstadoAFD([estadoInicialAFD]),  
        alfabeto: alfabeto  
    };
}

const afd1 = convertAFNtoAFD(afn1);
const afd2 = convertAFNtoAFD(afn2);
const afd3 = convertAFNtoAFD(afn3);

function exibirAFD(numero, afd) {
    console.log(`\n${'═'.repeat(60)}`);
    console.log(`  AUTÔMATO FINITO DETERMINÍSTICO #${numero}`);
    console.log(`${'═'.repeat(60)}`);
    console.log(`\n Estado Inicial: ${afd.inicial}`);
    console.log(` Estados Finais: [${afd.finais.join(', ')}]`);
    console.log(` Alfabeto: [${afd.alfabeto.join(', ')}]`);
    console.log(`\n Estados: [${afd.estados.join(', ')}]`);
    console.log(`\n Transições:`);
    for (const estado in afd.transicoes) {
        console.log(`   ${estado}:`);
        for (const simbolo in afd.transicoes[estado]) {
            console.log(`      ${simbolo} → ${afd.transicoes[estado][simbolo]}`);
        }
    }
    console.log(`\n`);
}

exibirAFD(1, afd1);
exibirAFD(2, afd2);
exibirAFD(3, afd3);
