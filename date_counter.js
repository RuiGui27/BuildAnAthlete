(function () {
    const tela = document.getElementById("tela_contador_datas");
    const botao_abrir = document.getElementById("botao_contar_dias");
    const botao_fechar = document.getElementById("fechar_contador_datas");
    const instrucao = document.getElementById("contador_datas_instrucao");
    const resultado = document.getElementById("contador_datas_resultado");
    const resultado_semanas = document.getElementById("contador_resultado_semanas");
    const resultado_dias = document.getElementById("contador_resultado_dias");
    const hoje = new Date();
    const campos = {
        inicial: {
            dia: document.getElementById("data_inicial_dia"),
            mes: document.getElementById("data_inicial_mes"),
            ano: document.getElementById("data_inicial_ano")
        },
        final: {
            dia: document.getElementById("data_final_dia"),
            mes: document.getElementById("data_final_mes"),
            ano: document.getElementById("data_final_ano")
        }
    };

    Object.values(campos).forEach(data => {
        data.ano.value = String(hoje.getFullYear());
        Object.values(data).forEach(campo => campo.addEventListener("input", atualizar_resultado));
    });

    function ler_data(campos_data) {
        const dia = Number(campos_data.dia.value);
        const mes = Number(campos_data.mes.value);
        const ano = Number(campos_data.ano.value);
        if (!Number.isInteger(dia) || !Number.isInteger(mes) || !Number.isInteger(ano) ||
            dia < 1 || mes < 1 || mes > 12 || ano < 1 || ano > 9999) {
            return null;
        }
        const ultimo_dia = new Date(0);
        ultimo_dia.setUTCHours(0, 0, 0, 0);
        ultimo_dia.setUTCFullYear(ano, mes, 0);
        const dias_no_mes = ultimo_dia.getUTCDate();
        if (dia > dias_no_mes) return null;
        const data = new Date(0);
        data.setUTCHours(0, 0, 0, 0);
        data.setUTCFullYear(ano, mes - 1, dia);
        return data.getTime();
    }

    function atualizar_resultado() {
        const inicio = ler_data(campos.inicial);
        const fim = ler_data(campos.final);
        if (inicio === null || fim === null) {
            instrucao.hidden = false;
            resultado.hidden = true;
            return;
        }
        const total_dias = Math.abs(fim - inicio) / 86400000;
        const semanas = (total_dias / 7).toFixed(2);
        resultado_semanas.textContent = `${semanas} weeks`;
        resultado_dias.textContent = `${total_dias} ${total_dias === 1 ? "day" : "days"}`;
        instrucao.hidden = true;
        resultado.hidden = false;
    }

    window.abrir_contador_datas = function () {
        tela.style.display = "flex";
        tela.setAttribute("aria-hidden", "false");
        campos.inicial.dia.focus();
    };

    window.fechar_contador_datas = function () {
        tela.style.display = "none";
        tela.setAttribute("aria-hidden", "true");
        botao_abrir.focus();
    };

    botao_fechar.addEventListener("click", window.fechar_contador_datas);
    tela.addEventListener("click", evento => {
        if (evento.target === tela) window.fechar_contador_datas();
    });
})();
