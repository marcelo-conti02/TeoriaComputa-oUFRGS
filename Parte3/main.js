const afn = {
    estados: ["q0", "q1", "q2"],
    alfabeto: ["a", "b"],
    inicial: "q0",
    finais: ["q2"],
    transicoes: {
        q0: {
            a: ["q0", "q1"],
            b: []
        },
        q1: {
            a: [],
            b: ["q2"]
        },
        q2: {
            a: [],
            b: []
        }
    }
};

function convertAFNtoAFD(afn) {
    return 'AFD';
}

const afd = convertAFNtoAFD(afn);

console.log(afd);