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
    
    const estadosAFN = [afn.estados];
    const transicoesAFN = afn.transicoes;
    const finaisAFN = afn.finais;
    
    const estadoVazioAFD = 'vazio';
    const estadoInicialAFD = afn.inicial;
    const estadosAFD = [];
    const transicoesAFD = {};
    const finaisAFD = [];

    // fila de conjuntos (cada conjunto é um array de estados do AFN)
    const queueAFD = [[estadoInicialAFD]];
    const visitadosAFD = [];

    //retorna uma string representando o nome do estado
    function nomeEstado(arr) {
        if (arr.length === 0) return estadoVazioAFD;
        return arr.join(',');
    }

    function mover(conjunto, simbolo) {
        const destino = [];
        for (let i = 0; i < conjunto.length; i++) {
            const e = conjunto[i];
            const trans = (transicoesAFN[e] && transicoesAFN[e][simbolo]) || [];
            for (let j = 0; j < trans.length; j++) {
                const t = trans[j];
                if (destino.indexOf(t) === -1) destino.push(t);
            }
        }
        return destino;
    }

    while (queueAFD.length > 0) {
        const atual = queueAFD.shift();
        const nomeAtual = nomeEstado(atual);
        if (visitadosAFD.indexOf(nomeAtual) !== -1) continue;
        visitadosAFD.push(nomeAtual);
        estadosAFD.push(nomeAtual);
        transicoesAFD[nomeAtual] = {};

        // marcar estado final se contém algum final do AFN
        for (let i = 0; i < finaisAFN.length; i++) {
            if (atual.indexOf(finaisAFN[i]) !== -1) {
                if (finaisAFD.indexOf(nomeAtual) === -1) finaisAFD.push(nomeAtual);
                break;
            }
        }

        for (let k = 0; k < alfabeto.length; k++) {
            const simbolo = alfabeto[k];
            const novoConjunto = mover(atual, simbolo);
            const nomeNovo = nomeEstado(novoConjunto);
            transicoesAFD[nomeAtual][simbolo] = nomeNovo;

            if (nomeNovo === estadoVazioAFD) {
                if (estadosAFD.indexOf(estadoVazioAFD) === -1 && visitadosAFD.indexOf(estadoVazioAFD) === -1) {
                    estadosAFD.push(estadoVazioAFD);
                    transicoesAFD[estadoVazioAFD] = {};
                    for (let s = 0; s < alfabeto.length; s++) transicoesAFD[estadoVazioAFD][alfabeto[s]] = estadoVazioAFD;
                }
            } else {
                // enfileirar se não visitado e não já na fila
                if (visitadosAFD.indexOf(nomeNovo) === -1) {
                    let jaNaFila = false;
                    for (let q = 0; q < queueAFD.length; q++) if (nomeEstado(queueAFD[q]) === nomeNovo) { jaNaFila = true; break; }
                    if (!jaNaFila) queueAFD.push(novoConjunto);
                }
            }
        }
    }

    return {
        estados: estadosAFD,
        transicoes: transicoesAFD,
        finais: finaisAFD,
        inicial: nomeEstado([estadoInicialAFD]),
        alfabeto: alfabeto
    };
}

const afd1 = convertAFNtoAFD(afn1);
const afd2 = convertAFNtoAFD(afn2);
const afd3 = convertAFNtoAFD(afn3);


console.log('Exemplo 1: ' + JSON.stringify(afd1));
console.log('Exemplo 2: ' + JSON.stringify(afd2));
console.log('Exemplo 3: ' + JSON.stringify(afd3));
