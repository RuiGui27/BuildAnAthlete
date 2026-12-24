/* ==========================================================================
   MENU_GRAFICOS.JS - Ecrã "Graphics" (Menus > Graphics)
   - "Add Custom Graph" cria um gráfico independente; "Add Exercise Graph" liga-o aos treinos.
   - "Add 1RM Graph" usa as datas de 1RM indicadas no dicionário de exercícios.
   - Custom graphs têm até cinco itens; exercise graphs rastreiam até cinco exercícios da mesma métrica.
     As linhas ligam apenas pontos da série ativa.
   - Todos os pontos mostram também a progressão desde o ponto anterior da mesma série.
   - Gráficos podem ser ocultados; "Overall feeling over time" acompanha o self-assessment diário.
   - Cada gráfico mostra 10 dias em desktop e 5 em mobile; os botões percorrem intervalos e o gesto mobile avança um dia.
   - O eixo Y adapta-se à magnitude dos valores do gráfico.
   - Os gráficos ficam em localStorage ("graficos"); novos gráficos são acrescentados ao fim da ordem visual.
   - Títulos e legendas visíveis estão em inglês.
   - Usa funções de menu_treinos.js (normalizar_texto, exercicios_do_dicionario,
     exercicio_dicionario_por_nome, abrir_info_exercicio). Tudo fica dentro desta função,
     por isso só "abrir_graficos" é exposta globalmente.
   ========================================================================== */

(function () {
    const CHAVE_GRAFICOS = "graficos";
    const CHAVE_ORDEM_GRAFICOS = "ordem_graficos";
    const CHAVE_INICIOS_LINHA_GRAFICOS = "inicios_linha_graficos";
    const CHAVE_PR_TEMPORARIO_EXCLUIDO = "pontos_pr_temporarios_excluidos";
    const CHAVE_SERIES_COM_LINHAS = "series_com_linhas_graficos";
    const CHAVE_TREINOS = "treinos";
    const CHAVE_SENTIMENTO_OCULTO = "grafico_sentimento_oculto";
    const ID_GRAFICO_SENTIMENTO = "__overall_feeling_over_time__";
    const TITULO_GRAFICO_SENTIMENTO = "Overall feeling over time";
    const NOME_EIXO_Y_PADRAO = "Metric to track";
    const DIAS_SEMANA_CURTOS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const DIA_MS = 24 * 60 * 60 * 1000;
    const NS_SVG = "http://www.w3.org/2000/svg";
    const MAX_ITENS_GRAFICO = 5;
    const SERIE_MESCLADA = "__merged__";
    const CORES_ITENS = ["#ff5722", "#e600a9", "#176b3a", "#e6edf2", "#111111"];

    const tela_graficos = document.getElementById("tela_graficos");
    const tela_grafico_exercicio_temporario = document.getElementById("tela_grafico_exercicio_temporario");
    const painel_grafico_exercicio_temporario =
        document.getElementById("painel_grafico_exercicio_temporario");
    const painel_grafico_pr_exercicio_temporario =
        document.getElementById("painel_grafico_pr_exercicio_temporario");
    const botao_modo_pr_temporario = document.getElementById("botao_modo_pr_temporario");
    const botao_remover_pr_temporario = document.getElementById("botao_remover_pr_temporario");
    const titulo_grafico_exercicio_temporario =
        document.getElementById("titulo_grafico_exercicio_temporario");
    const botao_fechar_grafico_exercicio_temporario =
        document.getElementById("botao_fechar_grafico_exercicio_temporario");
    const botao_home_grafico_exercicio_temporario =
        document.getElementById("botao_home_grafico_exercicio_temporario");
    const botao_home_grafico_pr_exercicio_temporario =
        document.getElementById("botao_home_grafico_pr_exercicio_temporario");
    const botao_grafico_exercicio_temporario_antes =
        document.getElementById("botao_grafico_exercicio_temporario_antes");
    const botao_grafico_exercicio_temporario_depois =
        document.getElementById("botao_grafico_exercicio_temporario_depois");
    const intervalo_grafico_exercicio_temporario =
        document.getElementById("intervalo_grafico_exercicio_temporario");
    const botao_grafico_pr_exercicio_temporario_antes =
        document.getElementById("botao_grafico_pr_exercicio_temporario_antes");
    const botao_grafico_pr_exercicio_temporario_depois =
        document.getElementById("botao_grafico_pr_exercicio_temporario_depois");
    const intervalo_grafico_pr_exercicio_temporario =
        document.getElementById("intervalo_grafico_pr_exercicio_temporario");
    const menu_principal = document.getElementById("botão_menu");
    const tela_info_exercicio = document.getElementById("tela_info_exercicio");
    const botoes_adicionar_graficos = document.getElementById("botoes_adicionar_graficos");
    const botao_adicionar = document.getElementById("botao_adicionar_grafico");
    const botao_adicionar_exercicio = document.getElementById("botao_adicionar_grafico_exercicio");
    const botao_adicionar_pr = document.getElementById("botao_adicionar_grafico_pr");
    const lista_graficos = document.getElementById("lista_graficos");
    const marcador_info = document.getElementById("exercicio_info_grafico");

    const tela_criar = document.getElementById("tela_criar_grafico");
    const titulo_criar = document.getElementById("titulo_criar_grafico");
    const botao_fechar_criar = document.getElementById("botao_fechar_criar_grafico");
    const campo_nome_custom = document.getElementById("campo_nome_custom_grafico");
    const campo_nome_eixo_y_custom =
        document.getElementById("campo_nome_eixo_y_custom_grafico");
    const campo_nome_exercicio = document.getElementById("campo_nome_exercicio_grafico");
    const campo_nome_custom_container = document.getElementById("campo_nome_custom_container");
    const campo_nome_eixo_y_custom_container =
        document.getElementById("campo_nome_eixo_y_custom_container");
    const campo_escala_y_custom_container =
        document.getElementById("campo_escala_y_custom_container");
    const seletor_escala_y_custom =
        document.getElementById("seletor_escala_y_custom_grafico");
    const campo_limite_y_custom =
        document.getElementById("campo_limite_y_custom_grafico");
    const campo_nome_exercicio_container = document.getElementById("campo_nome_exercicio_container");
    const campo_exercicio_container = document.getElementById("campo_exercicio_container");
    const campo_criterio_1rm_container = document.getElementById("campo_criterio_1rm_container");
    const campo_criterio_1rm = document.getElementById("campo_criterio_1rm");
    const campo_pesquisa = document.getElementById("campo_pesquisa_grafico");
    const caixa_sugestoes = document.getElementById("sugestoes_pesquisa_grafico");
    const lista_exercicios = document.getElementById("lista_exercicios_grafico");
    const campo_descricao = document.getElementById("campo_descricao_grafico");
    const campo_descricao_container = document.getElementById("campo_descricao_container");
    const tela_tracking_exercicios = document.getElementById("tela_tracking_exercicios_grafico");
    const lista_tracking_exercicios = document.getElementById("lista_tracking_exercicios_grafico");
    const botao_fechar_tracking_exercicios = document.getElementById("botao_fechar_tracking_exercicios_grafico");
    const botao_mesclar_exercicios = document.getElementById("botao_mesclar_exercicios_grafico");
    const botao_linhas_mescladas = document.getElementById("botao_linhas_mescladas_grafico");
    const botao_adicionar_exercicio_rastreado = document.getElementById("botao_adicionar_exercicio_rastreado_grafico");
    const botao_confirmar_tracking_exercicios = document.getElementById("botao_confirmar_tracking_exercicios_grafico");
    const tela_adicionar_exercicio_rastreado = document.getElementById("tela_adicionar_exercicio_rastreado_grafico");
    const campo_pesquisa_exercicio_rastreado = document.getElementById("campo_pesquisa_exercicio_rastreado_grafico");
    const sugestoes_exercicio_rastreado = document.getElementById("sugestoes_exercicio_rastreado_grafico");
    const lista_exercicios_rastreados = document.getElementById("lista_exercicios_rastreados_grafico");
    const erro_adicionar_exercicio_rastreado = document.getElementById("erro_adicionar_exercicio_rastreado_grafico");
    const botao_fechar_adicionar_exercicio_rastreado = document.getElementById("botao_fechar_adicionar_exercicio_rastreado_grafico");
    const botao_cancelar_adicionar_exercicio_rastreado = document.getElementById("botao_cancelar_adicionar_exercicio_rastreado_grafico");
    const botao_confirmar_adicionar_exercicio_rastreado = document.getElementById("botao_confirmar_adicionar_exercicio_rastreado_grafico");

    const tela_descricao = document.getElementById("tela_descricao_grafico");
    const tela_data = document.getElementById("tela_data_grafico");
    const form_data = document.getElementById("form_data_grafico");
    const data_dia = document.getElementById("data_grafico_dia");
    const data_mes = document.getElementById("data_grafico_mes");
    const data_ano = document.getElementById("data_grafico_ano");
    const erro_data = document.getElementById("erro_data_grafico");
    let navegar_data_aberta = null;
    let origem_data_aberta = null;
    const texto_descricao = document.getElementById("texto_descricao_grafico");
    const campo_editar_nome_descricao =
        document.getElementById("campo_editar_nome_descricao_grafico");
    const texto_nome_eixo_y_descricao =
        document.getElementById("texto_nome_eixo_y_descricao_grafico");
    const rotulo_editar_nome_eixo_y =
        document.getElementById("rotulo_editar_nome_eixo_y_grafico");
    const campo_editar_nome_eixo_y =
        document.getElementById("campo_editar_nome_eixo_y_grafico");
    const texto_escala_y_descricao =
        document.getElementById("texto_escala_y_descricao_grafico");
    const rotulo_editar_escala_y =
        document.getElementById("rotulo_editar_escala_y_grafico");
    const seletor_editar_escala_y =
        document.getElementById("seletor_editar_escala_y_grafico");
    const campo_editar_limite_y =
        document.getElementById("campo_editar_limite_y_grafico");
    const rotulo_editar_descricao = document.getElementById("rotulo_editar_descricao_grafico");
    const erro_descricao = document.getElementById("erro_descricao_grafico");
    const campo_editar_descricao = document.getElementById("campo_editar_descricao_grafico");
    const botao_editar_descricao = document.getElementById("botao_editar_descricao_grafico");
    const botao_guardar_descricao = document.getElementById("botao_guardar_descricao_grafico");
    const botao_cancelar_descricao = document.getElementById("botao_cancelar_descricao_grafico");
    const botao_fechar_descricao = document.getElementById("botao_fechar_descricao_grafico");
    // gráfico cujas informações estão abertas na janela +Info
    let grafico_descricao_aberto = null;
    let grafico_exercicio_temporario_aberto = null;
    const erro_criar = document.getElementById("erro_criar_grafico");
    const botao_guardar = document.getElementById("botao_guardar_grafico");

    // dicionário ordenado por nome (carregado ao abrir "Create graphic") e exercício escolhido
    let exercicios_disponiveis = [];
    let exercicio_escolhido = null;
    let tipo_criacao_grafico = "custom";

    // primeiro dia visível de cada gráfico (id -> dias desde 1970-01-01), só em memória
    const janelas = new Map();
    let quantidade_dias_atual = dias_visiveis();
    let frame_redimensionar = null;

    // estado de cada cartão (id do gráfico -> modo de remoção e ids dos pontos selecionados), só em memória
    const estados_cartoes = new Map();

    const tela_remover = document.getElementById("tela_remover_grafico");
    const nome_remover = document.getElementById("nome_remover_grafico");
    const botao_cancelar_remover = document.getElementById("botao_cancelar_remover_grafico");
    const botao_confirmar_remover = document.getElementById("botao_confirmar_remover_grafico");
    // gráfico que está à espera de confirmação para ser removido
    let grafico_a_remover = null;
    const tela_item = document.getElementById("tela_item_grafico");
    const titulo_item = document.getElementById("titulo_item_grafico");
    const campo_nome_item = document.getElementById("campo_nome_item_grafico");
    const erro_item = document.getElementById("erro_item_grafico");
    const botao_cancelar_item = document.getElementById("botao_cancelar_item_grafico");
    const botao_guardar_item = document.getElementById("botao_guardar_item_grafico");
    const tela_remover_item = document.getElementById("tela_remover_item_grafico");
    const nome_remover_item = document.getElementById("nome_remover_item_grafico");
    const botao_cancelar_remover_item = document.getElementById("botao_cancelar_remover_item_grafico");
    const botao_confirmar_remover_item = document.getElementById("botao_confirmar_remover_item_grafico");
    const tela_input_valor = document.getElementById("tela_input_valor_grafico");
    const formulario_input_valor = document.getElementById("form_input_valor_grafico");
    const titulo_input_valor = document.getElementById("titulo_input_valor_grafico");
    const seletor_tipo_valor = document.getElementById("seletor_tipo_valor_grafico");
    const campos_valor_unico = document.getElementById("campos_valor_unico_grafico");
    const campos_sets_reps = document.getElementById("campos_sets_reps_grafico");
    const campo_sets = document.getElementById("campo_sets_grafico");
    const campo_reps = document.getElementById("campo_reps_grafico");
    const campo_intensidade = document.getElementById("campo_intensidade_grafico");
    const campo_detalhes_ponto = document.getElementById("campo_detalhes_ponto_grafico");
    const secao_detalhes_ponto = document.getElementById("secao_detalhes_ponto_grafico");
    const subtitulo_input_valor = document.getElementById("subtitulo_input_valor_grafico");
    const aviso_limite_detalhes_ponto =
        document.getElementById("aviso_limite_detalhes_ponto_grafico");
    const campo_valor = document.getElementById("campo_valor_grafico");
    const campo_dia = document.getElementById("campo_dia_grafico");
    const campo_mes = document.getElementById("campo_mes_grafico");
    const campo_ano = document.getElementById("campo_ano_grafico");
    const erro_input_valor = document.getElementById("erro_input_valor_grafico");
    const botao_cancelar_input_valor = document.getElementById("botao_cancelar_input_valor_grafico");
    const botao_remover_ponto_por_data = document.getElementById("botao_remover_ponto_por_data_grafico");
    const tela_confirmar_remover_ponto_por_data =
        document.getElementById("tela_confirmar_remover_ponto_por_data_grafico");
    const aviso_confirmar_remover_ponto_por_data =
        document.getElementById("aviso_confirmar_remover_ponto_por_data_grafico");
    const botao_cancelar_remover_ponto_por_data =
        document.getElementById("botao_cancelar_remover_ponto_por_data_grafico");
    const botao_confirmar_remover_ponto_por_data =
        document.getElementById("botao_confirmar_remover_ponto_por_data_grafico");
    let editor_item = null;
    let item_a_remover = null;
    const series_com_linhas = new Map();
    carregar_series_com_linhas();
    let entrada_valor_aberta = null;
    let ponto_a_remover_por_data = null;
    let estado_tracking_aberto = null;
    let exercicios_para_rastrear = [];
    let exercicio_a_adicionar = null;
    let menu_display_original = null;
    let botoes_adicionar_display_original = null;
    let info_exercicio_aberta_por_grafico = false;

    const dialogos_graficos = [
        tela_grafico_exercicio_temporario,
        tela_criar,
        document.getElementById("tela_remover_grafico"),
        tela_confirmar_remover_ponto_por_data,
        tela_item,
        tela_remover_item,
        tela_input_valor,
        tela_tracking_exercicios,
        tela_adicionar_exercicio_rastreado,
        tela_data,
        tela_descricao
    ];

    function atualizar_visibilidade_menu() {
        if (info_exercicio_aberta_por_grafico && tela_info_exercicio.style.display !== "flex") {
            info_exercicio_aberta_por_grafico = false;
        }
        const dialogo_aberto = dialogos_graficos.some(dialogo => dialogo.style.display === "flex") ||
            (info_exercicio_aberta_por_grafico && tela_info_exercicio.style.display === "flex");
        if (dialogo_aberto && menu_display_original === null) {
            menu_display_original = menu_principal.style.display;
            menu_principal.style.display = "none";
        } else if (!dialogo_aberto && menu_display_original !== null) {
            menu_principal.style.display = menu_display_original;
            menu_display_original = null;
        }
        if (dialogo_aberto && botoes_adicionar_display_original === null) {
            botoes_adicionar_display_original = botoes_adicionar_graficos.style.display;
            botoes_adicionar_graficos.style.display = "none";
        } else if (!dialogo_aberto && botoes_adicionar_display_original !== null) {
            botoes_adicionar_graficos.style.display = botoes_adicionar_display_original;
            botoes_adicionar_display_original = null;
        }
    }

    const observador_dialogos_graficos = new MutationObserver(atualizar_visibilidade_menu);
    [...dialogos_graficos, tela_info_exercicio].forEach(dialogo =>
        observador_dialogos_graficos.observe(dialogo, { attributes: true, attributeFilter: ["style"] })
    );

    function estado_cartao(id) {
        if (!estados_cartoes.has(id)) {
            estados_cartoes.set(id, {
                removendo_ponto: false,
                editando_ponto: false,
                pr_relativo: false,
                pontos: [],
                ponto_em_destaque: null
            });
        }
        return estados_cartoes.get(id);
    }

    /* ---------- utilidades ---------- */

    function el(tag, classe = "", texto = "") {
        const elemento = document.createElement(tag);
        if (classe) elemento.className = classe;
        if (texto) elemento.textContent = texto;
        return elemento;
    }

    function gerar_id() {
        return "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    function formatar_numero(valor) {
        return valor.toLocaleString("en-US", { maximumFractionDigits: 2 });
    }

    function formatar_valor_exato(valor) {
        return String(valor);
    }

    function formatar_mudanca_percentual(valor_anterior, valor_atual) {
        if (valor_anterior === 0) return "N/A";
        const mudanca = (valor_atual - valor_anterior) / Math.abs(valor_anterior) * 100;
        const prefixo = mudanca > 0 ? "+" : "";
        return `${prefixo}${formatar_numero(mudanca)}%`;
    }

    /* ---------- datas: x = dias de calendário desde 1970-01-01 (UTC) ---------- */

    function dia_de_calendario(ano, mes, dia) {
        const data = new Date(0);
        data.setUTCFullYear(ano, mes - 1, dia);
        return Math.round(data.getTime() / DIA_MS);
    }

    function dia_de_hoje() {
        const agora = new Date();
        return dia_de_calendario(agora.getFullYear(), agora.getMonth() + 1, agora.getDate());
    }

    function dias_visiveis() {
        return window.matchMedia("(max-width: 899px)").matches ? 5 : 10;
    }

    function dois_digitos(numero) {
        return String(numero).padStart(2, "0");
    }

    // "02/12" para intervalos e dicas; o eixo X também inclui o dia da semana.
    function formatar_dia_curto(dia) {
        const data = new Date(dia * DIA_MS);
        return dois_digitos(data.getUTCDate()) + "/" + dois_digitos(data.getUTCMonth() + 1);
    }

    function formatar_rotulo_eixo_x(dia) {
        const data = new Date(dia * DIA_MS);
        return `${data.getUTCDate()}/${data.getUTCMonth() + 1} ${DIAS_SEMANA_CURTOS[data.getUTCDay()]}`;
    }

    function formatar_dia_completo(dia) {
        return formatar_dia_curto(dia) + "/" + new Date(dia * DIA_MS).getUTCFullYear();
    }

    /* ---------- armazenamento ---------- */

    function carregar_series_com_linhas() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_SERIES_COM_LINHAS) || "{}");
            if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
                throw new TypeError("Saved graph line visibility must be an object.");
            }
            Object.entries(dados).forEach(([grafico_id, serie_id]) => {
                if (typeof serie_id === "string" && serie_id) {
                    series_com_linhas.set(grafico_id, serie_id);
                }
            });
        } catch (erro) {
            console.error("Could not read saved graph line visibility:", erro);
        }
    }

    function guardar_series_com_linhas() {
        try {
            localStorage.setItem(CHAVE_SERIES_COM_LINHAS, JSON.stringify(Object.fromEntries(series_com_linhas)));
        } catch (erro) {
            console.error("Could not save graph line visibility:", erro);
        }
    }

    function definir_serie_com_linhas(grafico_id, serie_id) {
        series_com_linhas.set(grafico_id, serie_id);
        guardar_series_com_linhas();
    }

    function remover_serie_com_linhas(grafico_id) {
        if (series_com_linhas.delete(grafico_id)) guardar_series_com_linhas();
    }

    function normalizar_grafico(item) {
        if (!item || typeof item.nome !== "string") return null;
        const limite_eixo_y = Number(item.limite_eixo_y);
        const escala_y_modo = item.escala_y_modo === "fixed" &&
            Number.isFinite(limite_eixo_y) && limite_eixo_y > 0
            ? "fixed"
            : "flexible";
        const normalizar_pontos = pontos => Array.isArray(pontos)
            ? pontos.filter(p => p && Number.isFinite(p.dia) && Number.isFinite(p.y))
                .map(p => ({ ...p, id: String(p.id || gerar_id()) }))
            : [];
        const inferir_modo_valor = pontos => pontos.some(ponto =>
            ponto && (ponto.sets !== undefined || ponto.reps !== undefined || ponto.intensidade !== undefined)
        ) ? "sets_reps_intensity" : "single";
        const modo_valor_grafico = ["single", "sets_reps_intensity"].includes(item.modo_valor)
            ? item.modo_valor
            : null;
        const itens = Array.isArray(item.itens)
            ? item.itens.filter(registo => registo && typeof registo.nome === "string").map(registo => {
                const pontos = normalizar_pontos(registo.pontos);
                const modo_valor = ["single", "sets_reps_intensity"].includes(registo.modo_valor)
                    ? registo.modo_valor
                    : modo_valor_grafico || inferir_modo_valor(pontos);
                return {
                    id: String(registo.id || gerar_id()),
                    nome: registo.nome,
                    visivel: registo.visivel !== false,
                    modo_valor,
                    pontos
                };
            })
            : [{
                id: gerar_id(),
                nome: item.nome,
                visivel: true,
                modo_valor: modo_valor_grafico || inferir_modo_valor(normalizar_pontos(item.pontos)),
                pontos: normalizar_pontos(item.pontos)
            }];
        return {
            id: String(item.id || gerar_id()),
            nome: item.nome,
            tipo_grafico: item.tipo_grafico === "pr" ? "pr" : "",
            criterio_1rm: item.criterio_1rm === "lowest" ? "lowest" : "highest",
            descricao: typeof item.descricao === "string" ? item.descricao : "",
            nome_eixo_y: typeof item.nome_eixo_y === "string" && item.nome_eixo_y.trim()
                ? item.nome_eixo_y.trim().slice(0, 40)
                : NOME_EIXO_Y_PADRAO,
            escala_y_modo,
            limite_eixo_y: escala_y_modo === "fixed" ? limite_eixo_y : null,
            oculto: item.oculto === true,
            exercicio_id: item.exercicio_id !== undefined ? item.exercicio_id : null,
            exercicios_rastreados: Array.isArray(item.exercicios_rastreados)
                ? [...new Set(item.exercicios_rastreados.filter(id => id !== null && id !== undefined).map(String))]
                    .slice(0, MAX_ITENS_GRAFICO)
                : item.exercicio_id !== null && item.exercicio_id !== undefined
                    ? [String(item.exercicio_id)]
                    : [],
            unidade_eixo_y: typeof item.unidade_eixo_y === "string" ? item.unidade_eixo_y : "",
            exercicios_mesclados: item.exercicios_mesclados === true,
            exercicios_rastreamento_configurado: item.exercicios_rastreamento_configurado === true,
            pontos_excluidos: Array.isArray(item.pontos_excluidos)
                ? [...new Set(item.pontos_excluidos.map(String))]
                : [],
            exercicio_personalizado: item.exercicio_personalizado === true,
            dias_excluidos: Array.isArray(item.dias_excluidos)
                ? [...new Set(item.dias_excluidos.filter(Number.isSafeInteger))]
                : [],
            itens
        };
    }

    function ler_graficos() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_GRAFICOS) || "[]");
            return Array.isArray(dados) ? dados.map(normalizar_grafico).filter(Boolean) : [];
        } catch (erro) {
            console.error("Could not read the saved graphics:", erro);
            return [];
        }
    }

    function guardar_graficos(lista) {
        try {
            localStorage.setItem(CHAVE_GRAFICOS, JSON.stringify(lista));
            return true;
        } catch (erro) {
            console.error("Could not save the graphics:", erro);
            alert("Could not save data in the browser.");
            return false;
        }
    }

    function ler_grafico(id) {
        if (id === ID_GRAFICO_SENTIMENTO) return criar_grafico_sentimento();
        return ler_graficos().find(grafico => grafico.id === id) || null;
    }

    /* ---------- dicionário de exercícios ---------- */

    function valores_do_exercicio(ex, campo_lista, campo_texto) {
        if (Array.isArray(ex[campo_lista])) return ex[campo_lista];
        return String(ex[campo_texto] || "").split(",").map(valor => valor.trim()).filter(Boolean);
    }

    function detalhes_do_exercicio(ex) {
        return [
            valores_do_exercicio(ex, "categorias", "categoria").join(", "),
            valores_do_exercicio(ex, "musculos", "musculo").join(", ")
        ].filter(Boolean).join(" · ");
    }

    // a mesma pesquisa do dicionário: nome, categoria ou músculo (sem maiúsculas nem acentos)
    function corresponde_pesquisa(ex, termo) {
        const pesquisa = normalizar_texto(termo);
        if (!pesquisa) return true;
        const campos = [
            ex.nome,
            ...valores_do_exercicio(ex, "categorias", "categoria"),
            ...valores_do_exercicio(ex, "musculos", "musculo")
        ];
        return campos.some(valor => normalizar_texto(valor).includes(pesquisa));
    }

    // O título é independente; o primeiro ID rastreado identifica o exercício de referência.
    function exercicio_do_grafico(grafico) {
        if (grafico.exercicio_personalizado) return null;
        const id = grafico.exercicios_rastreados[0] ?? grafico.exercicio_id;
        return exercicios_do_dicionario().find(ex => String(ex.id) === String(id)) ||
            ((id === null || id === undefined) && !grafico.exercicios_rastreamento_configurado
                ? exercicios_do_dicionario().find(ex => normalizar_texto(ex.nome) === normalizar_texto(grafico.nome))
                : null) || null;
    }

    function ids_exercicios_rastreados(grafico) {
        return grafico.exercicios_rastreados.length
            ? grafico.exercicios_rastreados
            : grafico.exercicio_id === null || grafico.exercicio_id === undefined
                ? []
                : [String(grafico.exercicio_id)];
    }

    // Migra referências antigas e conserva a unidade de referência do gráfico.
    function sincronizar_graficos_com_dicionario() {
        let dados_originais = [];
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_GRAFICOS) || "[]");
            dados_originais = Array.isArray(dados) ? dados : [];
        } catch (erro) {
            console.error("Could not read the saved graphics:", erro);
        }
        const lista = ler_graficos();
        let mudou = lista.length !== dados_originais.length;
        lista.forEach((grafico, indice_grafico) => {
            const original = dados_originais[indice_grafico];
            if (!Array.isArray(original?.itens)) mudou = true;
            const ids_anteriores = Array.isArray(original?.exercicios_rastreados)
                ? original.exercicios_rastreados.map(String)
                : original?.exercicio_id !== null && original?.exercicio_id !== undefined
                    ? [String(original.exercicio_id)]
                    : [];
            if (JSON.stringify(ids_anteriores) !== JSON.stringify(grafico.exercicios_rastreados)) mudou = true;
            const ex = exercicio_do_grafico(grafico);
            if (eh_grafico_pr(grafico) && ex && grafico.nome !== ex.nome) {
                grafico.nome = ex.nome;
                mudou = true;
            }
            if (ex && String(grafico.exercicio_id) !== String(ex.id)) {
                grafico.exercicio_id = ex.id;
                mudou = true;
            }
            if (ex && !grafico.unidade_eixo_y) {
                grafico.unidade_eixo_y = ex.pr_unidade || "";
                mudou = true;
            }
            grafico.itens.forEach((item, indice_item) => {
                const item_original = original?.itens?.[indice_item];
                if (!item_original?.id || item_original.nome !== item.nome ||
                    item_original.modo_valor !== item.modo_valor || !Array.isArray(item_original.pontos)) {
                    mudou = true;
                }
                item.pontos.forEach(ponto => {
                    if (!item_original?.pontos?.some(ponto_original => ponto_original.id === ponto.id)) mudou = true;
                });
            });
        });
        if (mudou) guardar_graficos(lista);
    }

    function exercicios_ordenados() {
        return exercicios_do_dicionario()
            .slice()
            .sort((a, b) => normalizar_texto(a.nome).localeCompare(normalizar_texto(b.nome)));
    }

    function exercicio_tem_dados_pr(exercicio) {
        const pr_atual = ler_numero_treino(exercicio?.pr_valor);
        return pr_atual !== null && pr_atual >= 0 && data_pr_do_exercicio(exercicio) !== null;
    }

    function exercicio_permite_pr_relativo(exercicio) {
        const bw = ler_numero_treino(exercicio?.bw_at_pr);
        return exercicio_tem_dados_pr(exercicio) && bw !== null && bw > 0 &&
            ["kg", "lb", "w"].includes(String(exercicio.pr_unidade || "").trim().toLowerCase()) &&
            ["kg", "lb"].includes(String(exercicio.bw_at_pr_unidade || "Kg").trim().toLowerCase());
    }

    function configurar_botao_modo_pr(botao, grafico) {
        if (!botao) return;
        const estado = estado_cartao(grafico.id);
        const exercicio = exercicios_do_dicionario()
            .find(item => String(item.id) === String(grafico.exercicio_id));
        botao.hidden = !exercicio_permite_pr_relativo(exercicio);
        if (botao.hidden) estado.pr_relativo = false;
        botao.textContent = estado.pr_relativo ? "Relative" : "Absolute";
        botao.setAttribute("aria-label", `1RM display: ${botao.textContent}. Switch to ${estado.pr_relativo ? "Absolute" : "Relative"}`);
        botao.setAttribute("aria-pressed", String(estado.pr_relativo));
    }

    function alternar_modo_pr(grafico, atualizar) {
        const exercicio = exercicios_do_dicionario()
            .find(item => String(item.id) === String(grafico.exercicio_id));
        if (!exercicio_permite_pr_relativo(exercicio)) return;
        const estado = estado_cartao(grafico.id);
        estado.pr_relativo = !estado.pr_relativo;
        atualizar();
    }

    /* ---------- gráfico ---------- */

    function eh_grafico_exercicio(grafico) {
        return grafico.exercicio_personalizado !== true &&
            !eh_grafico_pr(grafico) &&
            !eh_grafico_sentimento(grafico);
    }

    function eh_grafico_pr(grafico) {
        return grafico.tipo_grafico === "pr";
    }

    function eh_grafico_sentimento(grafico) {
        return grafico.id === ID_GRAFICO_SENTIMENTO;
    }

    function criar_grafico_sentimento() {
        return {
            id: ID_GRAFICO_SENTIMENTO,
            nome: TITULO_GRAFICO_SENTIMENTO,
            tipo_grafico: "feeling",
            descricao: "",
            exercicio_personalizado: false,
            itens: []
        };
    }

    function nome_exibicao_grafico(grafico) {
        if (eh_grafico_sentimento(grafico)) return TITULO_GRAFICO_SENTIMENTO;
        if (eh_grafico_pr(grafico)) {
            const exercicio = exercicio_do_grafico(grafico);
            return `1RM graph: ${exercicio?.nome || grafico.nome}`;
        }
        return grafico.nome;
    }

    function ler_numero_treino(valor) {
        const texto = String(valor ?? "").trim();
        if (!texto) return null;
        const numero = Number(texto.replace(",", "."));
        return Number.isFinite(numero) ? numero : null;
    }

    function dia_da_chave_treino(chave) {
        const partes = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(chave);
        if (!partes) return null;
        const [ano, mes, dia] = partes.slice(1).map(Number);
        const numero_dia = dia_de_calendario(ano, mes, dia);
        const data = new Date(numero_dia * DIA_MS);
        if (data.getUTCFullYear() !== ano || data.getUTCMonth() + 1 !== mes || data.getUTCDate() !== dia) {
            return null;
        }
        return numero_dia;
    }

    function fator_unidade(unidade) {
        const chave = String(unidade || "").trim().toLowerCase();
        const unidades = {
            kg: ["mass", 1],
            lb: ["mass", 0.45359237],
            m: ["length", 1],
            meters: ["length", 1],
            cm: ["length", 0.01],
            in: ["length", 0.0254],
            yards: ["length", 0.9144],
            km: ["length", 1000],
            miles: ["length", 1609.344],
            s: ["time", 1],
            seconds: ["time", 1],
            minutes: ["time", 60],
            minuts: ["time", 60],
            hours: ["time", 3600]
        };
        return unidades[chave] || null;
    }

    function converter_unidade(valor, origem, destino) {
        const unidade_origem = String(origem || "").trim().toLowerCase();
        const unidade_destino = String(destino || "").trim().toLowerCase();
        if (unidade_origem === unidade_destino) return valor;
        const fator_origem = fator_unidade(origem);
        const fator_destino = fator_unidade(destino);
        if (!fator_origem || !fator_destino || fator_origem[0] !== fator_destino[0]) return null;
        return valor * fator_origem[1] / fator_destino[1];
    }

    const TIPOS_SET_COMPATIVEIS_COM_GRAFICO = new Set([
        "yards", "meters", "km", "miles", "seconds", "minuts", "minutes", "hours"
    ]);

    function tabela_compativel_para_grafico(tabela) {
        return Array.isArray(tabela?.secoes) && tabela.secoes.length > 0 &&
            tabela.secoes.every(secao => {
                const tipo = String(secao?.tipo || "").toLowerCase();
                return (tipo === "reps" || TIPOS_SET_COMPATIVEIS_COM_GRAFICO.has(tipo)) &&
                    secao?.unidade === "%";
            });
    }

    function volume_de_tabela_exercicio(exercicio) {
        let tabela = exercicio.tabela;
        if (!tabela && exercicio.sets !== undefined && exercicio.reps !== undefined) {
            const intensidade_original = String(exercicio.intensity || "").trim();
            const unidade_intensidade = exercicio.intensity_tipo ||
                (/%$/.test(intensidade_original) || /^\d+(?:[.,]\d+)?$/.test(intensidade_original) ? "%" : "");
            if (!unidade_intensidade) return null;
            tabela = {
                secoes: [{ tipo: "reps", unidade: unidade_intensidade }],
                series: [{
                    sets: exercicio.sets,
                    valores: [{
                        reps: exercicio.reps,
                        intensidade: intensidade_original.replace(/%$/, "")
                    }]
                }]
            };
        }

        if (!tabela_compativel_para_grafico(tabela) ||
            !Array.isArray(tabela.series) || tabela.series.length === 0) {
            return null;
        }

        let volume = 0;
        for (const serie of tabela.series) {
            const sets = ler_numero_treino(serie?.sets);
            if (!Number.isInteger(sets) || sets < 1 ||
                !Array.isArray(serie.valores) || serie.valores.length !== tabela.secoes.length) {
                return null;
            }
            for (const celula of serie.valores) {
                const quantidade = ler_numero_treino(celula?.reps);
                const intensidade = ler_numero_treino(celula?.intensidade);
                if (quantidade === null || quantidade <= 0 || intensidade === null || intensidade < 0) return null;
                volume += sets * quantidade * intensidade / 100;
            }
        }
        return Number.isFinite(volume) ? volume : null;
    }

    function obter_base_exercicio(exercicio_treino, exercicio_dicionario) {
        const rm = String(exercicio_treino.rm_diario ?? "").trim();
        if (rm) {
            const valor = ler_numero_treino(rm);
            return valor !== null && valor >= 0
                ? { valor, unidade: exercicio_dicionario.pr_unidade || exercicio_treino.rm_unidade || "" }
                : null;
        }

        const pr = ler_numero_treino(exercicio_dicionario.pr_valor);
        return pr !== null && pr >= 0
            ? { valor: pr, unidade: exercicio_dicionario.pr_unidade || "" }
            : null;
    }

    function dados_grafico_exercicio(grafico) {
        const ids = ids_exercicios_rastreados(grafico);
        const exercicios = ids
            .map(id => exercicios_do_dicionario().find(ex => String(ex.id) === String(id)))
            .filter(Boolean);
        const primeiro_exercicio = exercicios[0];
        const unidade = grafico.unidade_eixo_y || primeiro_exercicio?.pr_unidade || "";
        if (exercicios.length === 0) return { pontos: [], unidade, aviso: "" };

        const treinos = JSON.parse(localStorage.getItem(CHAVE_TREINOS) || "{}");
        if (!treinos || typeof treinos !== "object" || Array.isArray(treinos)) {
            throw new TypeError("Saved workouts must be an object keyed by workout date.");
        }

        const nomes_exercicios = new Map(exercicios.map(ex => [
            String(ex.id),
            { exercicio: ex, nome_normalizado: normalizar_texto(ex.nome) }
        ]));
        const pontos_por_exercicio_dia = new Map();
        const dias_excluidos = new Set(grafico.dias_excluidos);
        const pontos_excluidos = new Set(grafico.pontos_excluidos);
        let unidades_incompativeis = false;

        Object.entries(treinos).forEach(([chave, lista_treinos]) => {
            const dia = dia_da_chave_treino(chave);
            if (dia === null || !Array.isArray(lista_treinos)) return;
            lista_treinos.forEach(treino => {
                if (!Array.isArray(treino?.exercicios)) return;
                treino.exercicios.forEach(exercicio_treino => {
                    if (!exercicio_treino || exercicio_treino.separador) return;
                    const entrada = [...nomes_exercicios.entries()].find(([, valor]) =>
                        valor.nome_normalizado === normalizar_texto(exercicio_treino.nome)
                    );
                    if (!entrada) return;
                    const [id_exercicio, { exercicio }] = entrada;
                    const id_ponto = `workout-${id_exercicio}-${dia}`;
                    if (dias_excluidos.has(dia) || pontos_excluidos.has(id_ponto)) return;

                    const base = obter_base_exercicio(exercicio_treino, exercicio);
                    const volume = volume_de_tabela_exercicio(exercicio_treino);
                    if (!base || volume === null) return;
                    const valor = converter_unidade(base.valor * volume, base.unidade, unidade);
                    if (valor === null) {
                        unidades_incompativeis = true;
                        return;
                    }
                    const chave_ponto = `${id_exercicio}:${dia}`;
                    const ponto = pontos_por_exercicio_dia.get(chave_ponto) || {
                        id: id_ponto,
                        dia,
                        y: 0,
                        item_id: id_exercicio,
                        indice_item: ids.indexOf(id_exercicio),
                        nome_item: exercicio.nome,
                        unidade,
                        visivel: true
                    };
                    ponto.y += valor;
                    pontos_por_exercicio_dia.set(chave_ponto, ponto);
                });
            });
        });

        let pontos = [...pontos_por_exercicio_dia.values()]
            .map(ponto => ({ ...ponto, y: Number(ponto.y.toPrecision(15)) }));
        if (grafico.exercicios_mesclados) {
            const por_dia = new Map();
            pontos.forEach(ponto => {
                const mesclado = por_dia.get(ponto.dia) || {
                    id: `workout-merged-${ponto.dia}`,
                    dia: ponto.dia,
                    y: 0,
                    item_id: SERIE_MESCLADA,
                    indice_item: 0,
                    nome_item: "Merged exercises",
                    unidade,
                    visivel: true
                };
                mesclado.y += ponto.y;
                por_dia.set(ponto.dia, mesclado);
            });
            pontos = [...por_dia.values()]
                .map(ponto => ({ ...ponto, y: Number(ponto.y.toPrecision(15)) }));
        }
        pontos.sort((a, b) => a.dia - b.dia || a.indice_item - b.indice_item);

        return {
            pontos,
            unidade,
            aviso: unidades_incompativeis
                ? "Some workout entries were omitted because their RM/1RM units are incompatible."
                : ""
        };
    }

    function dados_grafico_pr(grafico, relativo = false) {
        const exercicio = exercicios_do_dicionario()
            .find(item => String(item.id) === String(grafico.exercicio_id));
        if (!exercicio) {
            return {
                pontos: [],
                unidade: grafico.unidade_eixo_y || "",
                aviso: "The exercise for this 1RM graph is no longer in the dictionary."
            };
        }
        if (!exercicio_tem_dados_pr(exercicio)) {
            return { pontos: [], unidade: "", aviso: "Enter a 1RM and 1RM date in the exercise dictionary." };
        }

        relativo = relativo && exercicio_permite_pr_relativo(exercicio);
        const unidade_atual = String(exercicio.pr_unidade || "").trim();
        const unidade = relativo ? "x BW" : unidade_atual;
        const excluidos = new Set(grafico.pontos_excluidos || []);
        const entradas = (Array.isArray(exercicio.historico_pr) ? exercicio.historico_pr : [])
            .filter(registo => registo?.data_pr_confirmada === true);
        // O valor atual usa sempre os campos guardados no dicionário.
        entradas.push({
            valor: exercicio.pr_valor,
            unidade: unidade_atual,
            dia: data_pr_do_exercicio(exercicio),
            bw_at_pr: exercicio.bw_at_pr,
            bw_at_pr_unidade: exercicio.bw_at_pr_unidade
        });
        const por_dia = new Map();
        let unidades_incompativeis = false;
        const entradas_por_data = new Map(entradas.map(registo => [registo.dia, registo]));
        entradas_por_data.forEach(registo => {
            const dia = dia_da_chave_treino(String(registo.dia || ""));
            const original = ler_numero_treino(registo.valor);
            if (dia === null || original === null || original < 0) return;
            let valor = converter_unidade(original, registo.unidade, unidade_atual);
            if (valor === null) {
                unidades_incompativeis = true;
                return;
            }
            if (relativo) {
                const bw = ler_numero_treino(registo.bw_at_pr);
                const unidade_bw = String(registo.bw_at_pr_unidade || "Kg").trim();
                if (bw === null || bw <= 0) return;
                const base = ["kg", "lb"].includes(unidade_atual.toLowerCase())
                    ? converter_unidade(bw, unidade_bw, unidade_atual)
                    : bw;
                if (base === null || base <= 0) return;
                valor /= base;
            }
            if (!Number.isFinite(valor)) return;
            const id = `pr-${exercicio.id}-${dia}`;
            if (excluidos.has(id)) return;
            por_dia.set(dia, {
                id,
                dia,
                y: Number(valor.toPrecision(15)),
                item_id: String(exercicio.id),
                indice_item: 0,
                nome_item: exercicio.nome,
                unidade,
                visivel: true
            });
        });
        return {
            pontos: [...por_dia.values()].sort((a, b) => a.dia - b.dia),
            unidade,
            aviso: unidades_incompativeis
                ? "Some 1RM history entries were omitted because their units are incompatible."
                : ""
        };
    }

    function ler_pontos_pr_temporarios_excluidos() {
        const dados = JSON.parse(localStorage.getItem(CHAVE_PR_TEMPORARIO_EXCLUIDO) || "{}");
        if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
            throw new TypeError("Saved temporary 1RM exclusions must be an object.");
        }
        return dados;
    }

    function pontos_pr_temporarios_excluidos(exercicio_id) {
        try {
            const pontos = ler_pontos_pr_temporarios_excluidos()[String(exercicio_id)];
            return Array.isArray(pontos) ? pontos.map(String) : [];
        } catch (erro) {
            console.error("Could not read the temporary 1RM exclusions:", erro);
            return [];
        }
    }

    function guardar_pontos_pr_temporarios_excluidos(exercicio_id, pontos) {
        try {
            const dados = ler_pontos_pr_temporarios_excluidos();
            localStorage.setItem(CHAVE_PR_TEMPORARIO_EXCLUIDO, JSON.stringify({
                ...dados, [String(exercicio_id)]: pontos
            }));
            return true;
        } catch (erro) {
            console.error("Could not save the temporary 1RM exclusions:", erro);
            alert("Could not save data in the browser.");
            return false;
        }
    }

    function repor_ponto_pr_exercicio(exercicio) {
        const data = data_pr_do_exercicio(exercicio);
        const valor = ler_numero_treino(exercicio?.pr_valor);
        const dia = data ? dia_da_chave_treino(data) : null;
        if (dia === null || valor === null || valor < 0) return;

        const id_ponto = `pr-${exercicio.id}-${dia}`;
        const graficos = ler_graficos();
        let alterou = false;
        graficos.forEach(grafico => {
            if (!eh_grafico_pr(grafico) || String(grafico.exercicio_id) !== String(exercicio.id)) return;
            const inicio = janelas.get(grafico.id);
            if (inicio === undefined || dia < inicio || dia >= inicio + dias_visiveis()) {
                janelas.set(grafico.id, dia - dias_visiveis() + 1);
            }
            const restantes = grafico.pontos_excluidos.filter(id => id !== id_ponto);
            if (restantes.length !== grafico.pontos_excluidos.length) {
                grafico.pontos_excluidos = restantes;
                alterou = true;
            }
        });
        if (alterou) guardar_graficos(graficos);

        const temporarios = pontos_pr_temporarios_excluidos(exercicio.id);
        const restantes = temporarios.filter(id => id !== id_ponto);
        if (restantes.length !== temporarios.length) {
            guardar_pontos_pr_temporarios_excluidos(exercicio.id, restantes);
        }
        const aberto = grafico_exercicio_temporario_aberto;
        if (aberto && String(aberto.grafico_pr.exercicio_id) === String(exercicio.id)) {
            aberto.grafico_pr.pontos_excluidos = restantes;
            if (dia < aberto.inicio_pr || dia >= aberto.inicio_pr + dias_visiveis()) {
                aberto.inicio_pr = dia - dias_visiveis() + 1;
            }
            renderizar_grafico_exercicio_temporario();
        }
        if (tela_graficos.style.display === "block") renderizar_graficos();
    }

    function dados_grafico_sentimento() {
        const treinos = JSON.parse(localStorage.getItem(CHAVE_TREINOS) || "{}");
        if (!treinos || typeof treinos !== "object" || Array.isArray(treinos)) {
            throw new TypeError("Saved workouts must be an object keyed by workout date.");
        }

        const pontos = [];
        Object.entries(treinos).forEach(([chave, lista_treinos]) => {
            const dia = dia_da_chave_treino(chave);
            if (dia === null || !Array.isArray(lista_treinos)) return;
            let valor = null;
            for (const treino of lista_treinos) {
                const candidato = ler_numero_treino(treino?.autoavaliacao);
                if (candidato !== null && candidato >= 50 && candidato <= 100) {
                    valor = candidato;
                    break;
                }
            }
            if (valor === null) return;
            pontos.push({
                id: `feeling-${dia}`,
                dia,
                y: valor,
                item_id: ID_GRAFICO_SENTIMENTO,
                indice_item: 0,
                nome_item: TITULO_GRAFICO_SENTIMENTO,
                unidade: "",
                visivel: true
            });
        });
        return { pontos: pontos.sort((a, b) => a.dia - b.dia), unidade: "Feeling", aviso: "" };
    }

    function pontos_ordenados(grafico, apenas_visiveis = false, dados_grafico = null) {
        const pontos = eh_grafico_pr(grafico)
            ? (dados_grafico || dados_grafico_pr(grafico)).pontos
            : eh_grafico_sentimento(grafico)
                ? (dados_grafico || dados_grafico_sentimento()).pontos
            : eh_grafico_exercicio(grafico)
                ? (dados_grafico || dados_grafico_exercicio(grafico)).pontos
            : grafico.itens
                .flatMap((item, indice_item) => item.pontos.map(ponto => ({
                    ...ponto,
                    item_id: item.id,
                    indice_item,
                    nome_item: item.nome,
                    visivel: item.visivel
                })));
        return pontos
            .filter(ponto => !apenas_visiveis || ponto.visivel)
            .sort((a, b) => a.dia - b.dia);
    }

    function cor_ponto(grafico, indice_item) {
        return CORES_ITENS[indice_item % CORES_ITENS.length];
    }

    // eixo Y: passo redondo (1, 2, 2.5 ou 5 vezes uma potência de 10) e no máximo 5 intervalos
    function escala_y(maior_valor) {
        if (!(maior_valor > 0)) return { topo: 1, marcas: [0, 1] };
        const potencia = Math.pow(10, Math.floor(Math.log10(maior_valor) + 1e-9));
        const passo = [1, 2, 2.5, 5, 10]
            .map(fator => fator * potencia)
            .find(candidato => Math.ceil(maior_valor / candidato - 1e-9) <= 5);
        const topo = Math.ceil(maior_valor / passo - 1e-9) * passo;
        const marcas = [];
        for (let k = 0; k * passo <= topo + passo / 2; k++) {
            marcas.push(Number((k * passo).toFixed(6)));
        }
        return { topo, marcas };
    }

    function escala_y_fixa(limite) {
        return {
            topo: limite,
            marcas: Array.from({ length: 6 }, (_, indice) =>
                indice === 5 ? limite : limite / 5 * indice
            )
        };
    }

    // primeiro dia visível: por defeito, os 10 dias que acabam no último ponto (ou em hoje, sem pontos)
    function inicio_da_janela(grafico, pontos_do_grafico = null) {
        if (!janelas.has(grafico.id)) {
            const pontos = pontos_do_grafico || pontos_ordenados(grafico);
            const ultimo = pontos.length ? pontos[pontos.length - 1].dia : dia_de_hoje();
            janelas.set(grafico.id, ultimo - (dias_visiveis() - 1));
        }
        return janelas.get(grafico.id);
    }

    function rotulo_valor_ponto(grafico, ponto, dados_grafico) {
        const valor_y = ponto.y.toLocaleString("en-US", {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
            useGrouping: false
        });
        const valor = `${valor_y}${ponto.unidade ? ` ${ponto.unidade}` : ""}`;
        const anteriores = pontos_ordenados(grafico, true, dados_grafico)
            .filter(outro => String(outro.item_id) === String(ponto.item_id) && outro.dia < ponto.dia);
        const anterior = anteriores[anteriores.length - 1];
        const progresso = anterior
            ? ` · ${formatar_mudanca_percentual(anterior.y, ponto.y)}`
            : "";
        const detalhes = typeof ponto.detalhes === "string" ? ponto.detalhes.trim() : "";
        return `${valor}${progresso}${detalhes ? `\nDetails: ${detalhes}` : ""}`;
    }

    // desenha eixos, pontos visíveis e, no máximo, as linhas de um único item ativo
    function preencher_area(
        cartao,
        grafico,
        inicio,
        dados_grafico = null,
        interativo = true,
        ao_clicar_ponto = null,
        ao_deslizar = null
    ) {
        const area = cartao.querySelector(".grafico_area");
        const estado = estado_cartao(cartao.dataset.id);
        area.classList.toggle("remover_ponto", estado.removendo_ponto);
        const quantidade_dias = dias_visiveis();
        const fim = inicio + quantidade_dias - 1;
        const largura_dia = 100 / quantidade_dias;
        const posicao_x = dia => (dia - inicio + 0.5) * largura_dia;
        const todos_os_pontos = pontos_ordenados(grafico, false, dados_grafico);
        const pontos_visiveis = todos_os_pontos.filter(ponto => ponto.visivel);
        const menor_1rm = eh_grafico_pr(grafico) && grafico.criterio_1rm === "lowest";
        const melhor_y = pontos_visiveis.reduce((melhor, ponto) =>
            menor_1rm ? Math.min(melhor, ponto.y) : Math.max(melhor, ponto.y), menor_1rm ? Infinity : -Infinity);
        const rotulos_linha = [];
        const rotulos_valores = [];
        const linhas = document.createElementNS(NS_SVG, "svg");
        linhas.setAttribute("class", "grafico_linhas");
        linhas.setAttribute("viewBox", "0 0 100 100");
        linhas.setAttribute("preserveAspectRatio", "none");
        const camada_rotulos = el("div", "grafico_rotulos_linha");

        const eixo_y = el("div", "grafico_eixo_y");
        eixo_y.appendChild(el(
            "span",
            "",
            eh_grafico_sentimento(grafico)
                ? "Feeling"
                : eh_grafico_pr(grafico)
                    ? dados_grafico?.unidade || "1RM"
                    : eh_grafico_exercicio(grafico)
                        ? "Volume"
                : grafico.nome_eixo_y || NOME_EIXO_Y_PADRAO
        ));
        const marcas_y = el("div", "grafico_marcas_y");
        const plano = el("div", "grafico_plano");
        const marcas_x = el("div", "grafico_marcas_x");
        const eixo_x = el("div", "grafico_eixo_x", String(new Date().getFullYear()));

        for (let dia = inicio; dia <= fim; dia++) {
            const marca = el("span", "grafico_marca_x", formatar_rotulo_eixo_x(dia));
            marcas_x.appendChild(marca);
        }

        if (pontos_visiveis.length > 0 || grafico.escala_y_modo === "fixed") {
            const escala = grafico.escala_y_modo === "fixed"
                ? escala_y_fixa(grafico.limite_eixo_y)
                : escala_y(Math.max(...pontos_visiveis.map(p => p.y)));
            const posicao_y = valor => Math.min(valor / escala.topo, 1) * 100;

            escala.marcas.forEach(valor => {
                const altura = posicao_y(valor) + "%";
                const texto_valor = grafico.escala_y_modo === "fixed" && valor === escala.topo
                    ? formatar_valor_exato(valor)
                    : grafico.escala_y_modo === "fixed"
                        ? valor.toLocaleString("en-US", { maximumFractionDigits: 6 })
                        : formatar_numero(valor);
                const marca = el("span", "grafico_marca_y", texto_valor);
                marca.style.bottom = altura;
                marcas_y.appendChild(marca);

                const grade = el("div", "grafico_grade");
                grade.style.bottom = altura;
                plano.appendChild(grade);
            });

            if (eh_grafico_pr(grafico) || series_com_linhas.has(grafico.id)) {
                const serie_com_linhas = series_com_linhas.get(grafico.id);
                const pontos_linha = eh_grafico_pr(grafico)
                    ? pontos_ordenados(grafico, true, dados_grafico)
                    : eh_grafico_sentimento(grafico)
                    ? pontos_ordenados(grafico, true, dados_grafico)
                    : eh_grafico_exercicio(grafico)
                    ? pontos_ordenados(grafico, true, dados_grafico)
                        .filter(ponto => serie_com_linhas === SERIE_MESCLADA
                            ? ponto.item_id === SERIE_MESCLADA
                            : String(ponto.item_id) === String(serie_com_linhas))
                    : grafico.itens
                        .find(item => item.id === serie_com_linhas && item.visivel)
                        ?.pontos.slice().sort((a, b) => a.dia - b.dia) || [];
                for (let i = 0; i < pontos_linha.length - 1; i++) {
                    const a = pontos_linha[i];
                    const b = pontos_linha[i + 1];
                    const x1 = posicao_x(a.dia);
                    const y1 = 100 - posicao_y(a.y);
                    const x2 = posicao_x(b.dia);
                    const y2 = 100 - posicao_y(b.y);
                    const texto = formatar_mudanca_percentual(a.y, b.y);
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const comprimento = Math.hypot(dx, dy);
                    if (comprimento === 0) continue;
                    const meio_x = (x1 + x2) / 2;
                    const meio_y = (y1 + y2) / 2;
                    const rotulo = el("span", "grafico_linha_percentagem", texto);
                    rotulo.style.left = `${meio_x}%`;
                    rotulo.style.top = `${meio_y}%`;
                    const linha = document.createElementNS(NS_SVG, "path");
                    linha.setAttribute(
                        "stroke",
                        b.y > a.y ? "#00ff00" : b.y < a.y ? "#ff0000" : "#ffff00"
                    );
                    linha.setAttribute("stroke-width", "2");
                    linha.setAttribute("stroke-linecap", "round");
                    linha.setAttribute("vector-effect", "non-scaling-stroke");
                    linhas.appendChild(linha);
                    rotulos_linha.push({ rotulo, linha, x1, y1, x2, y2 });
                }
            }
            plano.appendChild(linhas);
            rotulos_linha.forEach(({ rotulo }) => camada_rotulos.appendChild(rotulo));
            if (rotulos_linha.length > 0) plano.appendChild(camada_rotulos);

            const pontos_no_intervalo = pontos_visiveis.filter(p => p.dia >= inicio && p.dia <= fim);
            pontos_no_intervalo.forEach(p => {
                const ponto = el(interativo ? "button" : "span", "ponto_grafico");
                ponto.classList.toggle("ponto_maximo", p.y === melhor_y);
                if (interativo) ponto.type = "button";
                ponto.style.left = posicao_x(p.dia) + "%";
                ponto.style.bottom = posicao_y(p.y) + "%";
                ponto.style.setProperty("--ponto-cor", p.y === melhor_y ? "#159447" : cor_ponto(grafico, p.indice_item));
                if (interativo) ponto.dataset.itemId = p.item_id || "";
                const rotulo_valor = rotulo_valor_ponto(grafico, p, dados_grafico);
                ponto.title = `${p.nome_item}, ${formatar_dia_completo(p.dia)}: ${rotulo_valor}`;
                if (interativo) {
                    ponto.setAttribute("aria-label", ponto.title);
                    ponto.classList.toggle("selecionado", estado.pontos.includes(p.id));
                    ponto.addEventListener("click", () => {
                        if (ao_clicar_ponto) ao_clicar_ponto(p);
                        else clicar_ponto(cartao, p);
                    });
                }
                plano.appendChild(ponto);

                if (interativo && estado.ponto_em_destaque === p.id) {
                    const valor = el(
                        "span",
                        "grafico_valor_ponto",
                        rotulo_valor
                    );
                    valor.style.left = posicao_x(p.dia) + "%";
                    valor.style.bottom = `calc(${posicao_y(p.y)}% + 10px)`;
                    plano.appendChild(valor);
                    rotulos_valores.push({ elemento: valor, x: posicao_x(p.dia) });
                }
            });
        }

        if (ao_deslizar) {
            let toque_inicial = null;
            let deslize_reconhecido = false;
            let arrasto_mouse = null;
            const aplicar_deslize = (delta_x, delta_y, dias = 1) => {
                if (Math.abs(delta_x) < 40 || Math.abs(delta_x) < Math.abs(delta_y) * 1.2) return;
                deslize_reconhecido = true;
                window.setTimeout(() => {
                    deslize_reconhecido = false;
                }, 0);
                ao_deslizar(delta_x < 0 ? 1 : -1, dias);
            };
            plano.addEventListener("click", evento => {
                if (!deslize_reconhecido) return;
                deslize_reconhecido = false;
                evento.preventDefault();
                evento.stopPropagation();
            }, true);
            const parar_arrasto_mouse = evento => {
                if (!arrasto_mouse || evento.pointerId !== arrasto_mouse.id) return;
                const inicio_arrasto = arrasto_mouse;
                arrasto_mouse = null;
                plano.classList.remove("grafico_arrastando");
                window.removeEventListener("pointermove", mover_mouse);
                window.removeEventListener("pointerup", parar_arrasto_mouse);
                window.removeEventListener("pointercancel", parar_arrasto_mouse);
                if (!inicio_arrasto.arrastando || evento.type === "pointercancel") return;
                const delta_x = evento.clientX - inicio_arrasto.x;
                const delta_y = evento.clientY - inicio_arrasto.y;
                const largura_dia = plano.clientWidth / quantidade_dias;
                const dias = Math.max(1, Math.round(Math.abs(delta_x) / Math.max(largura_dia, 1)));
                aplicar_deslize(delta_x, delta_y, dias);
            };
            const mover_mouse = evento => {
                if (!arrasto_mouse || evento.pointerId !== arrasto_mouse.id) return;
                const delta_x = evento.clientX - arrasto_mouse.x;
                const delta_y = evento.clientY - arrasto_mouse.y;
                if (!arrasto_mouse.arrastando &&
                    Math.abs(delta_x) > 8 &&
                    Math.abs(delta_x) > Math.abs(delta_y) * 1.2) {
                    arrasto_mouse.arrastando = true;
                    plano.classList.add("grafico_arrastando");
                    if (plano.hasPointerCapture(evento.pointerId)) return;
                    plano.setPointerCapture(evento.pointerId);
                }
                if (arrasto_mouse.arrastando) evento.preventDefault();
            };
            plano.addEventListener("pointerdown", evento => {
                if (evento.pointerType !== "mouse" || evento.button !== 0) return;
                arrasto_mouse = {
                    id: evento.pointerId,
                    x: evento.clientX,
                    y: evento.clientY,
                    arrastando: false
                };
                window.addEventListener("pointermove", mover_mouse, { passive: false });
                window.addEventListener("pointerup", parar_arrasto_mouse);
                window.addEventListener("pointercancel", parar_arrasto_mouse);
            });
            plano.addEventListener("touchstart", evento => {
                if (evento.touches.length !== 1) {
                    toque_inicial = null;
                    return;
                }
                toque_inicial = {
                    x: evento.touches[0].clientX,
                    y: evento.touches[0].clientY
                };
            }, { passive: true });
            plano.addEventListener("touchend", evento => {
                if (!toque_inicial || evento.changedTouches.length !== 1) {
                    toque_inicial = null;
                    return;
                }
                const delta_x = evento.changedTouches[0].clientX - toque_inicial.x;
                const delta_y = evento.changedTouches[0].clientY - toque_inicial.y;
                toque_inicial = null;
                aplicar_deslize(delta_x, delta_y);
            }, { passive: true });
            plano.addEventListener("touchcancel", () => {
                toque_inicial = null;
            }, { passive: true });
        }

        area.replaceChildren(eixo_y, marcas_y, plano, marcas_x, eixo_x);
        const rect_plano = plano.getBoundingClientRect();
        if (rect_plano.width > 0) {
            rotulos_valores.forEach(({ elemento, x }) => {
                const largura_rotulo = elemento.getBoundingClientRect().width;
                const x_px = x / 100 * rect_plano.width;
                const left_px = Math.max(0, Math.min(
                    rect_plano.width - largura_rotulo,
                    x_px - largura_rotulo / 2
                ));
                elemento.style.left = `${left_px / rect_plano.width * 100}%`;
                elemento.style.transform = "translateX(0)";
            });
        }
        if (rotulos_linha.length > 0) {
            const rect = linhas.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                const escala_x = rect.width / 100;
                const escala_y = rect.height / 100;
                rotulos_linha.forEach(({ rotulo, linha, x1, y1, x2, y2 }) => {
                    const x1_px = x1 * escala_x;
                    const y1_px = y1 * escala_y;
                    const x2_px = x2 * escala_x;
                    const y2_px = y2 * escala_y;
                    const dx_px = x2_px - x1_px;
                    const dy_px = y2_px - y1_px;
                    const comprimento_px = Math.hypot(dx_px, dy_px);
                    if (comprimento_px === 0) return;

                    let angulo = Math.atan2(dy_px, dx_px) * 180 / Math.PI;
                    if (angulo > 90) angulo -= 180;
                    if (angulo < -90) angulo += 180;
                    rotulo.style.transform = `translate(-50%, -50%) rotate(${angulo}deg)`;

                    const caixa_rotulo = rotulo.getBoundingClientRect();
                    const rotulo_visivel = caixa_rotulo.left >= rect.left &&
                        caixa_rotulo.right <= rect.right &&
                        caixa_rotulo.top >= rect.top &&
                        caixa_rotulo.bottom <= rect.bottom;
                    if (!rotulo_visivel) {
                        rotulo.hidden = true;
                        linha.setAttribute("d", `M ${x1} ${y1} L ${x2} ${y2}`);
                        return;
                    }

                    const intervalo_px = Math.min(rotulo.offsetWidth + 4, comprimento_px * 0.7);
                    const meio_x_px = (x1_px + x2_px) / 2;
                    const meio_y_px = (y1_px + y2_px) / 2;
                    const ux = dx_px / comprimento_px;
                    const uy = dy_px / comprimento_px;
                    const inicio_x = (meio_x_px - ux * intervalo_px / 2) / escala_x;
                    const inicio_y = (meio_y_px - uy * intervalo_px / 2) / escala_y;
                    const fim_x = (meio_x_px + ux * intervalo_px / 2) / escala_x;
                    const fim_y = (meio_y_px + uy * intervalo_px / 2) / escala_y;
                    linha.setAttribute(
                        "d",
                        `M ${x1} ${y1} L ${inicio_x} ${inicio_y} M ${fim_x} ${fim_y} L ${x2} ${y2}`
                    );
                });
            }
        }
    }

    // redesenha o gráfico, os itens monitorizados, o intervalo e as setas
    function atualizar_cartao(cartao) {
        const grafico = ler_grafico(cartao.dataset.id);
        if (!grafico) return;
        if (eh_grafico_pr(grafico)) {
            configurar_botao_modo_pr(cartao.querySelector(".grafico_modo_pr"), grafico);
        }
        const dados_grafico = eh_grafico_pr(grafico)
            ? dados_grafico_pr(grafico, estado_cartao(grafico.id).pr_relativo)
            : eh_grafico_sentimento(grafico) ? dados_grafico_sentimento()
            : eh_grafico_exercicio(grafico) ? dados_grafico_exercicio(grafico) : null;
        const pontos = pontos_ordenados(grafico, false, dados_grafico);
        const estado = estado_cartao(grafico.id);
        const ids_pontos_visiveis = new Set(pontos.filter(ponto => ponto.visivel).map(ponto => ponto.id));
        estado.pontos = estado.pontos.filter(id => ids_pontos_visiveis.has(id));
        if (!pontos.some(ponto => ponto.visivel && ponto.id === estado.ponto_em_destaque)) {
            estado.ponto_em_destaque = null;
        }
        const quantidade_dias = dias_visiveis();
        const inicio = inicio_da_janela(grafico, pontos);
        const fim = inicio + quantidade_dias - 1;

        preencher_area(
            cartao,
            grafico,
            inicio,
            dados_grafico,
            true,
            null,
            (direcao, dias = 1) => {
                if (!pontos.some(ponto => direcao > 0 ? ponto.dia > fim : ponto.dia < inicio)) return;
                mover_janela_dias(cartao, direcao * dias);
            }
        );
        cartao.querySelector(".grafico_erro").textContent = dados_grafico?.aviso || "";
        atualizar_botoes_pontos(cartao, grafico);
        const botao_linhas = cartao.querySelector(".grafico_botao_linhas");
        if (botao_linhas) {
            const ativo = series_com_linhas.get(grafico.id) === ID_GRAFICO_SENTIMENTO;
            botao_linhas.textContent = ativo ? "Hide lines" : "Show lines";
            botao_linhas.setAttribute("aria-pressed", String(ativo));
        }
        if (grafico.exercicio_personalizado) atualizar_lista_itens(cartao, grafico);
        cartao.querySelector(".grafico_intervalo").textContent =
            `${formatar_dia_completo(inicio)} – ${formatar_dia_completo(fim)}`;
        cartao.querySelector(".grafico_seta_antes")
            .setAttribute("aria-label", `Show the previous ${quantidade_dias} days`);
        cartao.querySelector(".grafico_seta_depois")
            .setAttribute("aria-label", `Show the next ${quantidade_dias} days`);
        cartao.querySelector(".grafico_seta_antes").disabled = !pontos.some(p => p.dia < inicio);
        cartao.querySelector(".grafico_seta_depois").disabled = !pontos.some(p => p.dia > fim);
    }

    function atualizar_todos_os_cartoes() {
        lista_graficos.querySelectorAll(".cartao_grafico").forEach(atualizar_cartao);
    }

    function renderizar_grafico_exercicio_temporario() {
        const estado = grafico_exercicio_temporario_aberto;
        if (!estado) return;
        const exercicio = exercicios_do_dicionario()
            .find(item => String(item.id) === String(estado.grafico_pr.exercicio_id));
        painel_grafico_pr_exercicio_temporario.hidden = !exercicio_tem_dados_pr(exercicio);
        configurar_botao_modo_pr(botao_modo_pr_temporario, estado.grafico_pr);
        const estado_pr = estado_cartao(estado.grafico_pr.id);
        estado.dados_pr = dados_grafico_pr(estado.grafico_pr, estado_pr.pr_relativo);
        const ids_visiveis = new Set(estado.dados_pr.pontos.map(ponto => ponto.id));
        estado_pr.pontos = estado_pr.pontos.filter(id => ids_visiveis.has(id));
        if (!ids_visiveis.has(estado_pr.ponto_em_destaque)) estado_pr.ponto_em_destaque = null;
        atualizar_botoes_pontos(painel_grafico_pr_exercicio_temporario, estado.grafico_pr);
        titulo_grafico_exercicio_temporario.textContent = estado.grafico.nome;
        const pontos = pontos_ordenados(estado.grafico, false, estado.dados);
        const pontos_pr = pontos_ordenados(estado.grafico_pr, false, estado.dados_pr);
        const quantidade_dias = dias_visiveis();
        const fim = estado.inicio + quantidade_dias - 1;
        const fim_pr = estado.inicio_pr + quantidade_dias - 1;

        preencher_area(
            painel_grafico_exercicio_temporario,
            estado.grafico,
            estado.inicio,
            estado.dados,
            true,
            ponto => {
                const estado_ponto = estado_cartao(estado.grafico.id);
                estado_ponto.ponto_em_destaque =
                    estado_ponto.ponto_em_destaque === ponto.id ? null : ponto.id;
                renderizar_grafico_exercicio_temporario();
            },
            (direcao, dias = 1) => {
                const fim = estado.inicio + quantidade_dias - 1;
                if (!pontos.some(ponto => direcao > 0 ? ponto.dia > fim : ponto.dia < estado.inicio)) return;
                estado.inicio += direcao * dias;
                renderizar_grafico_exercicio_temporario();
            }
        );
        preencher_area(
            painel_grafico_pr_exercicio_temporario,
            estado.grafico_pr,
            estado.inicio_pr,
            estado.dados_pr,
            true,
            ponto => {
                selecionar_ponto_cartao(estado_pr, ponto);
                renderizar_grafico_exercicio_temporario();
            },
            (direcao, dias = 1) => {
                if (!pontos_pr.some(ponto =>
                    direcao > 0 ? ponto.dia > fim_pr : ponto.dia < estado.inicio_pr
                )) return;
                estado.inicio_pr += direcao * dias;
                renderizar_grafico_exercicio_temporario();
            }
        );
        intervalo_grafico_exercicio_temporario.textContent =
            `${formatar_dia_completo(estado.inicio)} – ${formatar_dia_completo(fim)}`;
        intervalo_grafico_pr_exercicio_temporario.textContent =
            `${formatar_dia_completo(estado.inicio_pr)} – ${formatar_dia_completo(fim_pr)}`;
        botao_grafico_exercicio_temporario_antes.disabled =
            !pontos.some(ponto => ponto.dia < estado.inicio);
        botao_grafico_exercicio_temporario_depois.disabled =
            !pontos.some(ponto => ponto.dia > fim);
        botao_grafico_pr_exercicio_temporario_antes.disabled =
            !pontos_pr.some(ponto => ponto.dia < estado.inicio_pr);
        botao_grafico_pr_exercicio_temporario_depois.disabled =
            !pontos_pr.some(ponto => ponto.dia > fim_pr);
    }

    function abrir_grafico_exercicio_temporario(exercicio_id) {
        const exercicio = exercicios_do_dicionario()
            .find(item => String(item.id) === String(exercicio_id));
        if (!exercicio) {
            console.error("Could not open the graph: the exercise is no longer in the dictionary.");
            return;
        }

        const grafico = {
            id: `temporary-${gerar_id()}`,
            nome: exercicio.nome,
            exercicio_id: exercicio.id,
            exercicios_rastreados: [String(exercicio.id)],
            unidade_eixo_y: exercicio.pr_unidade || "",
            exercicios_mesclados: false,
            exercicios_rastreamento_configurado: true,
            pontos_excluidos: [],
            dias_excluidos: [],
            exercicio_personalizado: false,
            itens: []
        };
        const dados = dados_grafico_exercicio(grafico);
        const pontos = pontos_ordenados(grafico, false, dados);
        const quantidade_dias = dias_visiveis();
        const ultimo_dia = pontos.length ? pontos[pontos.length - 1].dia : dia_de_hoje();
        const grafico_pr = {
            ...grafico,
            id: `${grafico.id}-pr`,
            tipo_grafico: "pr",
            pontos_excluidos: pontos_pr_temporarios_excluidos(exercicio.id)
        };
        const dados_pr = dados_grafico_pr(grafico_pr);
        const pontos_pr = pontos_ordenados(grafico_pr, false, dados_pr);
        const ultimo_dia_pr = pontos_pr.length ? pontos_pr[pontos_pr.length - 1].dia : dia_de_hoje();

        grafico_exercicio_temporario_aberto = {
            grafico,
            dados,
            inicio: ultimo_dia - quantidade_dias + 1,
            grafico_pr,
            dados_pr,
            inicio_pr: ultimo_dia_pr - quantidade_dias + 1
        };
        series_com_linhas.set(grafico.id, String(exercicio.id));
        tela_grafico_exercicio_temporario.dataset.id = grafico.id;
        painel_grafico_exercicio_temporario.dataset.id = grafico.id;
        painel_grafico_pr_exercicio_temporario.dataset.id = grafico_pr.id;
        fechar_info_exercicio();
        tela_grafico_exercicio_temporario.style.display = "flex";
        renderizar_grafico_exercicio_temporario();
        botao_fechar_grafico_exercicio_temporario.focus();
    }

    function clicar_remover_pr_temporario() {
        const estado = grafico_exercicio_temporario_aberto;
        if (!estado) return;
        const grafico = estado.grafico_pr;
        const estado_pr = estado_cartao(grafico.id);
        if (estado_pr.removendo_ponto && estado_pr.pontos.length > 0) {
            const excluidos = [...new Set([...grafico.pontos_excluidos, ...estado_pr.pontos])];
            if (!guardar_pontos_pr_temporarios_excluidos(grafico.exercicio_id, excluidos)) return;
            grafico.pontos_excluidos = excluidos;
            estado_pr.removendo_ponto = false;
            estado_pr.pontos = [];
            estado_pr.ponto_em_destaque = null;
        } else {
            estado_pr.removendo_ponto = !estado_pr.removendo_ponto;
            estado_pr.pontos = [];
        }
        renderizar_grafico_exercicio_temporario();
    }

    function mover_janela_grafico_exercicio_temporario(direcao) {
        if (!grafico_exercicio_temporario_aberto) return;
        grafico_exercicio_temporario_aberto.inicio += direcao * dias_visiveis();
        renderizar_grafico_exercicio_temporario();
    }

    function mover_janela_grafico_pr_exercicio_temporario(direcao) {
        if (!grafico_exercicio_temporario_aberto) return;
        grafico_exercicio_temporario_aberto.inicio_pr += direcao * dias_visiveis();
        renderizar_grafico_exercicio_temporario();
    }

    function voltar_grafico_exercicio_temporario_a_hoje(chave_inicio) {
        if (!grafico_exercicio_temporario_aberto) return;
        grafico_exercicio_temporario_aberto[chave_inicio] = dia_de_hoje() - (dias_visiveis() - 1);
        renderizar_grafico_exercicio_temporario();
    }

    function fechar_grafico_exercicio_temporario() {
        if (grafico_exercicio_temporario_aberto) {
            const id = grafico_exercicio_temporario_aberto.grafico.id;
            const id_pr = grafico_exercicio_temporario_aberto.grafico_pr.id;
            estados_cartoes.delete(id);
            estados_cartoes.delete(id_pr);
            janelas.delete(id);
            janelas.delete(id_pr);
            series_com_linhas.delete(id);
        }
        grafico_exercicio_temporario_aberto = null;
        tela_grafico_exercicio_temporario.style.display = "none";
        delete tela_grafico_exercicio_temporario.dataset.id;
        delete painel_grafico_exercicio_temporario.dataset.id;
        delete painel_grafico_pr_exercicio_temporario.dataset.id;
    }

    function atualizar_lista_itens(cartao, grafico) {
        const lista = cartao.querySelector(".grafico_itens");
        lista.replaceChildren();

        grafico.itens.forEach((item, indice) => {
            const container = el("div", "grafico_item_container");
            const linha = el("div", "grafico_item_linha");
            const identificacao = el("div", "grafico_item_identificacao");
            const visibilidade = el("button", "grafico_item_visibilidade");
            visibilidade.type = "button";
            visibilidade.style.setProperty("--item-cor", CORES_ITENS[indice % CORES_ITENS.length]);
            visibilidade.setAttribute("aria-label", `${item.visivel ? "Hide" : "Show"} ${item.nome}`);
            visibilidade.setAttribute("aria-pressed", String(item.visivel));
            visibilidade.title = `${item.visivel ? "Hide" : "Show"} ${item.nome}`;
            visibilidade.addEventListener("click", () => alternar_visibilidade_item(grafico.id, item.id));

            const nome = el("span", "grafico_item_nome", item.nome);
            nome.title = item.nome;
            const mudar_nome = el("button", "grafico_item_mudar_nome", "Change name");
            mudar_nome.type = "button";
            mudar_nome.addEventListener("click", () => abrir_editor_item(grafico.id, item.id));
            identificacao.append(visibilidade, nome);

            const acoes = el("div", "grafico_item_acoes");
            const input = el("button", "grafico_item_input", "Input");
            input.type = "button";
            input.addEventListener("click", () => abrir_input_valor(grafico.id, item.id));
            const replicar = el("button", "grafico_item_replicar", "Replicate");
            replicar.type = "button";
            replicar.disabled = item.pontos.length === 0;
            replicar.title = `Copy the latest ${item.nome} point to today`;
            replicar.addEventListener("click", () => replicar_ultimo_ponto(grafico.id, item.id));
            const linhas = el(
                "button",
                `grafico_item_linhas${series_com_linhas.get(grafico.id) === item.id ? " ativo" : ""}`,
                series_com_linhas.get(grafico.id) === item.id ? "Hide lines" : "Show lines"
            );
            linhas.type = "button";
            linhas.setAttribute("aria-pressed", String(series_com_linhas.get(grafico.id) === item.id));
            linhas.disabled = !item.visivel;
            linhas.addEventListener("click", () => alternar_linhas_item(grafico.id, item.id));
            const remover = el("button", "grafico_item_remover", "Remove");
            remover.type = "button";
            remover.addEventListener("click", () => abrir_confirmacao_remover_item(grafico.id, item.id));
            acoes.append(mudar_nome, input, replicar, linhas, remover);
            linha.append(identificacao, acoes);
            container.appendChild(linha);
            lista.appendChild(container);
        });

        const adicionar = cartao.querySelector(".grafico_item_adicionar");
        adicionar.disabled = grafico.itens.length >= MAX_ITENS_GRAFICO;
    }

    function replicar_ultimo_ponto(grafico_id, item_id) {
        const lista = ler_graficos();
        const grafico = lista.find(registo => registo.id === grafico_id);
        const item = grafico?.itens.find(registo => registo.id === item_id);
        if (!grafico?.exercicio_personalizado || !item || item.pontos.length === 0) return;

        const ultimo_ponto = item.pontos.reduce((ultimo, ponto) =>
            !ultimo || ponto.dia > ultimo.dia ? ponto : ultimo, null);
        const hoje = dia_de_hoje();
        const ids_substituidos = new Set(item.pontos
            .filter(ponto => ponto.dia === hoje)
            .map(ponto => ponto.id));
        item.pontos = item.pontos.filter(ponto => ponto.dia !== hoje);
        item.pontos.push({ ...ultimo_ponto, id: gerar_id(), dia: hoje });
        if (!guardar_graficos(lista)) return;

        const estado = estado_cartao(grafico.id);
        estado.pontos = estado.pontos.filter(id => !ids_substituidos.has(id));
        if (ids_substituidos.has(estado.ponto_em_destaque)) estado.ponto_em_destaque = null;
        const quantidade_dias = dias_visiveis();
        const inicio = inicio_da_janela(grafico);
        if (hoje < inicio || hoje >= inicio + quantidade_dias) {
            janelas.set(grafico.id, hoje - (quantidade_dias - 1));
        }
        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        if (cartao) atualizar_cartao(cartao);
    }

    function alternar_visibilidade_item(grafico_id, item_id) {
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === grafico_id);
        const item = grafico?.itens.find(registo => registo.id === item_id);
        if (!item) return;
        item.visivel = !item.visivel;
        if (!guardar_graficos(lista)) return;
        if (!item.visivel && series_com_linhas.get(grafico_id) === item_id) {
            remover_serie_com_linhas(grafico_id);
        }
        atualizar_todos_os_cartoes();
    }

    function alternar_linhas_item(grafico_id, item_id) {
        if (series_com_linhas.has(grafico_id) && series_com_linhas.get(grafico_id) === item_id) {
            remover_serie_com_linhas(grafico_id);
        } else {
            definir_serie_com_linhas(grafico_id, item_id);
        }
        atualizar_todos_os_cartoes();
    }

    function abrir_editor_item(grafico_id, item_id = null) {
        const grafico = ler_grafico(grafico_id);
        if (!grafico) return;
        const item = item_id ? grafico.itens.find(registo => registo.id === item_id) : null;
        if (item_id && !item) return;
        if (!item && grafico.itens.length >= MAX_ITENS_GRAFICO) return;

        editor_item = { grafico_id, item_id };
        titulo_item.textContent = item ? "Change item name" : "Add tracked item";
        campo_nome_item.value = item?.nome || "";
        erro_item.textContent = "";
        erro_item.style.display = "none";
        tela_item.style.display = "flex";
        campo_nome_item.focus();
    }

    function fechar_editor_item() {
        tela_item.style.display = "none";
        editor_item = null;
        campo_nome_item.value = "";
        erro_item.textContent = "";
        erro_item.style.display = "none";
    }

    function guardar_nome_item() {
        if (!editor_item) return;
        const nome = campo_nome_item.value.trim();
        if (!nome) {
            erro_item.textContent = "Enter an item name.";
            erro_item.style.display = "block";
            campo_nome_item.focus();
            return;
        }
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === editor_item.grafico_id);
        if (!grafico) return;

        if (editor_item.item_id) {
            const item = grafico.itens.find(registo => registo.id === editor_item.item_id);
            if (!item) return;
            item.nome = nome;
        } else {
            if (grafico.itens.length >= MAX_ITENS_GRAFICO) return;
            grafico.itens.push({ id: gerar_id(), nome, visivel: true, modo_valor: "single", pontos: [] });
        }
        if (!guardar_graficos(lista)) return;

        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        fechar_editor_item();
        if (cartao) atualizar_cartao(cartao);
    }

    function abrir_confirmacao_remover_item(grafico_id, item_id) {
        const grafico = ler_grafico(grafico_id);
        const item = grafico?.itens.find(registo => registo.id === item_id);
        if (!item) return;
        item_a_remover = { grafico_id: grafico.id, item_id: item.id };
        nome_remover_item.textContent = item.nome;
        tela_remover_item.style.display = "flex";
        botao_cancelar_remover_item.focus();
    }

    function fechar_confirmacao_remover_item() {
        tela_remover_item.style.display = "none";
        item_a_remover = null;
    }

    function confirmar_remover_item() {
        if (!item_a_remover) return;
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === item_a_remover.grafico_id);
        if (!grafico) return;
        const ids_pontos = new Set(grafico.itens
            .find(item => item.id === item_a_remover.item_id)?.pontos.map(ponto => ponto.id) || []);
        grafico.itens = grafico.itens.filter(item => item.id !== item_a_remover.item_id);
        if (!guardar_graficos(lista)) return;

        const estado = estado_cartao(grafico.id);
        estado.pontos = estado.pontos.filter(id => !ids_pontos.has(id));
        if (series_com_linhas.get(grafico.id) === item_a_remover.item_id) {
            remover_serie_com_linhas(grafico.id);
        }
        fechar_confirmacao_remover_item();
        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        if (cartao) atualizar_cartao(cartao);
    }

    // O botão fica vermelho durante a seleção e verde quando há pontos para confirmar.
    function atualizar_botoes_pontos(cartao, grafico) {
        const estado = estado_cartao(grafico.id);
        const botao = cartao.querySelector(".grafico_remover_ponto");
        if (botao) {
            const confirmar = estado.removendo_ponto && estado.pontos.length > 0;
            botao.textContent = confirmar ? "Confirm" : "Remove point";
            botao.classList.toggle("ativo", estado.removendo_ponto && !confirmar);
            botao.classList.toggle("confirmar", confirmar);
            botao.setAttribute("aria-pressed", String(estado.removendo_ponto));
        }
        const botao_editar = cartao.querySelector(".grafico_editar_ponto");
        if (botao_editar) {
            botao_editar.classList.toggle("ativo", estado.editando_ponto);
            botao_editar.setAttribute("aria-pressed", String(estado.editando_ponto));
        }
    }

    function clicar_ponto(cartao, ponto) {
        const grafico = ler_grafico(cartao.dataset.id);
        if (!grafico) return;
        const estado = estado_cartao(cartao.dataset.id);
        if (estado.editando_ponto && grafico.exercicio_personalizado) {
            abrir_input_valor(grafico.id, ponto.item_id, ponto.id);
            return;
        }
        selecionar_ponto_cartao(estado, ponto);
        atualizar_cartao(cartao);
    }

    function selecionar_ponto_cartao(estado, ponto) {
        estado.ponto_em_destaque = estado.ponto_em_destaque === ponto.id ? null : ponto.id;
        if (estado.removendo_ponto) {
            estado.pontos = estado.pontos.includes(ponto.id)
                ? estado.pontos.filter(id => id !== ponto.id)
                : [...estado.pontos, ponto.id];
        }
    }

    // Remove point: entra/sai do modo de seleção; Confirm remove todos os pontos selecionados.
    function clicar_remover_ponto(cartao) {
        const grafico = ler_grafico(cartao.dataset.id);
        if (!grafico) return;
        const estado = estado_cartao(cartao.dataset.id);
        if (estado.removendo_ponto && estado.pontos.length > 0) {
            confirmar_remover_ponto(cartao);
            return;
        }
        estado.removendo_ponto = !estado.removendo_ponto;
        estado.editando_ponto = false;
        estado.pontos = [];
        atualizar_cartao(cartao);
    }

    function clicar_editar_ponto(cartao) {
        const grafico = ler_grafico(cartao.dataset.id);
        if (!grafico?.exercicio_personalizado) return;
        const estado = estado_cartao(grafico.id);
        estado.editando_ponto = !estado.editando_ponto;
        estado.removendo_ponto = false;
        estado.pontos = [];
        atualizar_cartao(cartao);
    }

    function confirmar_remover_ponto(cartao) {
        const estado = estado_cartao(cartao.dataset.id);
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === cartao.dataset.id);
        if (!grafico || estado.pontos.length === 0) return;
        const pontos_selecionados = new Set(estado.pontos);
        if (eh_grafico_pr(grafico)) {
            grafico.pontos_excluidos = [...new Set([...grafico.pontos_excluidos, ...pontos_selecionados])];
        } else if (eh_grafico_exercicio(grafico)) {
            const pontos_removidos = pontos_ordenados(grafico)
                .filter(ponto => pontos_selecionados.has(ponto.id));
            if (grafico.exercicios_mesclados) {
                grafico.dias_excluidos = [...new Set([
                    ...grafico.dias_excluidos,
                    ...pontos_removidos.map(ponto => ponto.dia)
                ])];
            } else {
                grafico.pontos_excluidos = [...new Set([
                    ...grafico.pontos_excluidos,
                    ...pontos_removidos.map(ponto => ponto.id)
                ])];
            }
        } else {
            grafico.itens.forEach(item => {
                item.pontos = item.pontos.filter(ponto => !pontos_selecionados.has(ponto.id));
            });
        }
        if (!guardar_graficos(lista)) return;
        estado.removendo_ponto = false;
        estado.pontos = [];
        estado.ponto_em_destaque = null;
        atualizar_cartao(cartao);
    }

    function mover_janela_dias(cartao, quantidade_dias) {
        const grafico = ler_grafico(cartao.dataset.id);
        if (!grafico) return;
        janelas.set(grafico.id, inicio_da_janela(grafico) + quantidade_dias);
        atualizar_cartao(cartao);
    }

    function voltar_janela_a_hoje(cartao) {
        const grafico = ler_grafico(cartao.dataset.id);
        if (!grafico) return;
        janelas.set(grafico.id, dia_de_hoje() - (dias_visiveis() - 1));
        atualizar_cartao(cartao);
    }

    function abrir_data_grafico(origem, navegar) {
        origem_data_aberta = origem;
        navegar_data_aberta = navegar;
        form_data.reset();
        data_ano.value = String(new Date().getFullYear());
        erro_data.hidden = true;
        erro_data.textContent = "";
        tela_data.style.display = "flex";
        data_dia.focus();
    }

    function fechar_data_grafico() {
        tela_data.style.display = "none";
        navegar_data_aberta = null;
        origem_data_aberta?.focus();
        origem_data_aberta = null;
    }

    form_data.addEventListener("submit", evento => {
        evento.preventDefault();
        if (!navegar_data_aberta) return;
        const campos = [data_ano.value.trim(), data_mes.value.trim(), data_dia.value.trim()];
        const data = campos.map((valor, indice) => valor.padStart(indice === 0 ? 4 : 2, "0")).join("-");
        const dia = campos.every(Boolean) && Number(campos[0]) > 0 && Number(campos[0]) <= 9999
            ? dia_da_chave_treino(data) : null;
        if (dia === null) {
            erro_data.textContent = campos.every(Boolean) ? "Enter a valid date." : "Please fill in the date.";
            erro_data.hidden = false;
            return;
        }
        navegar_data_aberta(dia);
        fechar_data_grafico();
    });
    document.getElementById("fechar_data_grafico").addEventListener("click", fechar_data_grafico);
    document.querySelectorAll(".grafico_data_temporario").forEach(botao => {
        botao.addEventListener("click", () => abrir_data_grafico(botao, dia => {
            if (!grafico_exercicio_temporario_aberto) return;
            const chave = botao.dataset.painel === "pr" ? "inicio_pr" : "inicio";
            grafico_exercicio_temporario_aberto[chave] = dia - dias_visiveis() + 1;
            renderizar_grafico_exercicio_temporario();
        }));
    });

    function ir_ao_dia_1rm(cartao, grafico) {
        const dados = dados_grafico_pr(grafico, estado_cartao(grafico.id).pr_relativo);
        const menor = grafico.criterio_1rm === "lowest";
        const maximo = dados.pontos.reduce((melhor, ponto) =>
            !melhor || (menor ? ponto.y < melhor.y : ponto.y > melhor.y) || (ponto.y === melhor.y && ponto.dia > melhor.dia)
                ? ponto : melhor, null);
        if (!maximo) return;
        const dia = maximo.dia;
        janelas.set(grafico.id, dia - dias_visiveis() + 1);
        atualizar_cartao(cartao);
    }

    function mover_janela(cartao, direcao) {
        mover_janela_dias(cartao, direcao * dias_visiveis());
    }

    function atualizar_campos_tipo_valor() {
        const usar_sets_reps = seletor_tipo_valor.value === "sets_reps_intensity";
        campos_sets_reps.hidden = !usar_sets_reps;
        campos_sets_reps.disabled = !usar_sets_reps;
        campos_valor_unico.hidden = usar_sets_reps;
        campos_valor_unico.disabled = usar_sets_reps;
    }

    function abrir_input_valor(grafico_id, item_id, ponto_id = null) {
        const grafico = ler_grafico(grafico_id);
        if (!grafico || !grafico.itens.some(item => item.id === item_id)) return;
        const item = grafico.itens.find(registo => registo.id === item_id);
        const ponto = ponto_id ? item.pontos.find(registo => registo.id === ponto_id) : null;
        if (ponto_id && (!grafico.exercicio_personalizado || !ponto)) return;
        entrada_valor_aberta = { grafico_id, item_id, ponto_id };
        formulario_input_valor.reset();
        titulo_input_valor.textContent = ponto ? "Edit Point" : "Input Value";
        subtitulo_input_valor.textContent = item.nome;
        secao_detalhes_ponto.hidden = grafico.exercicio_personalizado !== true;
        seletor_tipo_valor.value = ponto?.modo_valor || item.modo_valor;
        botao_remover_ponto_por_data.hidden = eh_grafico_exercicio(grafico);
        const hoje = new Date();
        campo_dia.value = String(hoje.getDate());
        campo_mes.value = String(hoje.getMonth() + 1);
        campo_ano.value = String(hoje.getFullYear());
        if (ponto) {
            const data = new Date(ponto.dia * DIA_MS);
            campo_dia.value = String(data.getUTCDate());
            campo_mes.value = String(data.getUTCMonth() + 1);
            campo_ano.value = String(data.getUTCFullYear());
            campo_detalhes_ponto.value = ponto.detalhes || "";
            if (seletor_tipo_valor.value === "sets_reps_intensity") {
                campo_sets.value = String(ponto.sets ?? "");
                campo_reps.value = String(ponto.reps ?? "");
                campo_intensidade.value = String(ponto.intensidade ?? "");
            } else {
                campo_valor.value = String(ponto.y);
            }
        }
        erro_input_valor.textContent = "";
        erro_input_valor.style.display = "none";
        aviso_limite_detalhes_ponto.hidden = true;
        atualizar_campos_tipo_valor();
        tela_input_valor.style.display = "flex";
        seletor_tipo_valor.focus();
    }

    function fechar_input_valor() {
        tela_input_valor.style.display = "none";
        fechar_confirmacao_remover_ponto_por_data();
        entrada_valor_aberta = null;
        formulario_input_valor.reset();
        erro_input_valor.textContent = "";
        erro_input_valor.style.display = "none";
        aviso_limite_detalhes_ponto.hidden = true;
        subtitulo_input_valor.textContent = "";
        titulo_input_valor.textContent = "Input Value";
    }

    function mostrar_erro_input_valor(texto) {
        erro_input_valor.textContent = texto;
        erro_input_valor.style.display = "block";
    }

    function excede_limite_detalhes_ponto(texto) {
        const inicio = campo_detalhes_ponto.selectionStart ?? campo_detalhes_ponto.value.length;
        const fim = campo_detalhes_ponto.selectionEnd ?? inicio;
        return campo_detalhes_ponto.value.length - (fim - inicio) + texto.length > 64;
    }

    campo_detalhes_ponto.addEventListener("beforeinput", evento => {
        if (typeof evento.inputType !== "string" || !evento.inputType.startsWith("insert") ||
            typeof evento.data !== "string") return;
        if (!excede_limite_detalhes_ponto(evento.data)) return;
        evento.preventDefault();
        aviso_limite_detalhes_ponto.hidden = false;
    });
    campo_detalhes_ponto.addEventListener("paste", evento => {
        const texto = evento.clipboardData?.getData("text/plain");
        if (typeof texto !== "string" || !excede_limite_detalhes_ponto(texto)) return;
        evento.preventDefault();
        aviso_limite_detalhes_ponto.hidden = false;
    });
    campo_detalhes_ponto.addEventListener("input", () => {
        if (campo_detalhes_ponto.value.length < 64) {
            aviso_limite_detalhes_ponto.hidden = true;
        }
    });

    function obter_dia_input_valor() {
        const campos_data = [campo_dia, campo_mes, campo_ano];
        for (const campo of campos_data) {
            if (!campo.checkValidity()) {
                campo.reportValidity();
                return null;
            }
        }
        const ano = Number(campo_ano.value);
        const mes = Number(campo_mes.value);
        const dia_mes = Number(campo_dia.value);
        const data = new Date(Date.UTC(ano, mes - 1, dia_mes));
        if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 ||
            data.getUTCDate() !== dia_mes) {
            mostrar_erro_input_valor("Enter a valid day, month, and year.");
            return null;
        }
        return dia_de_calendario(ano, mes, dia_mes);
    }

    function abrir_confirmacao_remover_ponto_por_data() {
        if (!entrada_valor_aberta) return;
        const dia = obter_dia_input_valor();
        if (dia === null) return;

        const grafico = ler_grafico(entrada_valor_aberta.grafico_id);
        const item = grafico?.itens.find(registo => registo.id === entrada_valor_aberta.item_id);
        if (!grafico || eh_grafico_exercicio(grafico) || !item) {
            mostrar_erro_input_valor("This custom graph or tracked item no longer exists.");
            return;
        }
        if (!item.pontos.some(ponto => ponto.dia === dia)) {
            mostrar_erro_input_valor("No point exists for the selected date.");
            return;
        }

        ponto_a_remover_por_data = { grafico_id: grafico.id, item_id: item.id, dia };
        aviso_confirmar_remover_ponto_por_data.textContent =
            `Are you sure you want to remove the point from ${formatar_dia_completo(dia)}?`;
        tela_confirmar_remover_ponto_por_data.style.display = "flex";
        botao_cancelar_remover_ponto_por_data.focus();
    }

    function fechar_confirmacao_remover_ponto_por_data() {
        tela_confirmar_remover_ponto_por_data.style.display = "none";
        ponto_a_remover_por_data = null;
    }

    function confirmar_remover_ponto_por_data() {
        if (!ponto_a_remover_por_data) return;
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === ponto_a_remover_por_data.grafico_id);
        const item = grafico?.itens.find(registo => registo.id === ponto_a_remover_por_data.item_id);
        if (!grafico || eh_grafico_exercicio(grafico) || !item) {
            mostrar_erro_input_valor("This custom graph or tracked item no longer exists.");
            fechar_confirmacao_remover_ponto_por_data();
            return;
        }

        const removidos = new Set(item.pontos
            .filter(ponto => ponto.dia === ponto_a_remover_por_data.dia)
            .map(ponto => ponto.id));
        if (removidos.size === 0) {
            mostrar_erro_input_valor("The point for this date no longer exists.");
            fechar_confirmacao_remover_ponto_por_data();
            return;
        }
        item.pontos = item.pontos.filter(ponto => !removidos.has(ponto.id));
        if (!guardar_graficos(lista)) return;

        const estado = estado_cartao(grafico.id);
        estado.pontos = estado.pontos.filter(id => !removidos.has(id));
        if (removidos.has(estado.ponto_em_destaque)) estado.ponto_em_destaque = null;
        fechar_confirmacao_remover_ponto_por_data();
        fechar_input_valor();
        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        if (cartao) atualizar_cartao(cartao);
    }

    function submeter_input_valor(evento) {
        evento.preventDefault();
        if (!entrada_valor_aberta || !formulario_input_valor.reportValidity()) return;

        const modo_valor = seletor_tipo_valor.value;
        const detalhes = campo_detalhes_ponto.value.trim();
        const dia = obter_dia_input_valor();
        if (dia === null) return;
        const ano = Number(campo_ano.value);
        const mes = Number(campo_mes.value);
        const dia_mes = Number(campo_dia.value);

        let y;
        let valores = {};
        if (modo_valor === "sets_reps_intensity") {
            const sets = Number(campo_sets.value);
            const reps = Number(campo_reps.value);
            const intensidade = Number(campo_intensidade.value);
            if (!Number.isInteger(sets) || sets < 1) {
                mostrar_erro_input_valor("Sets must be a whole number greater than zero.");
                campo_sets.focus();
                return;
            }
            y = sets * reps * intensidade;
            valores = { sets, reps, intensidade };
        } else {
            y = Number(campo_valor.value);
            valores = { valor: y };
        }
        if (!Number.isFinite(y) || y < 0) {
            mostrar_erro_input_valor("Enter a valid non-negative value.");
            return;
        }

        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === entrada_valor_aberta.grafico_id);
        const item = grafico?.itens.find(registo => registo.id === entrada_valor_aberta.item_id);
        if (!grafico || !item) {
            mostrar_erro_input_valor("This graphic or tracked item no longer exists.");
            return;
        }

        const ponto_original = entrada_valor_aberta.ponto_id
            ? item.pontos.find(ponto => ponto.id === entrada_valor_aberta.ponto_id)
            : null;
        if (entrada_valor_aberta.ponto_id && !ponto_original) {
            mostrar_erro_input_valor("This point no longer exists.");
            return;
        }
        const ids_substituidos = new Set(item.pontos
            .filter(ponto => ponto.dia === dia || ponto.id === ponto_original?.id)
            .map(ponto => ponto.id));
        item.pontos = item.pontos.filter(ponto =>
            ponto.id !== ponto_original?.id && ponto.dia !== dia
        );
        item.pontos.push({
            id: ponto_original?.id || gerar_id(),
            dia,
            y,
            modo_valor,
            ...(detalhes ? { detalhes } : {}),
            ...valores
        });
        item.modo_valor = modo_valor;
        if (!guardar_graficos(lista)) return;

        const estado = estado_cartao(grafico.id);
        estado.pontos = estado.pontos.filter(id => !ids_substituidos.has(id));
        if (estado.ponto_em_destaque && ids_substituidos.has(estado.ponto_em_destaque)) {
            estado.ponto_em_destaque = null;
        }
        if (entrada_valor_aberta.ponto_id) {
            estado.editando_ponto = false;
            estado.ponto_em_destaque = null;
        }
        const inicio = inicio_da_janela(grafico);
        const quantidade_dias = dias_visiveis();
        if (dia < inicio || dia >= inicio + quantidade_dias) {
            janelas.set(grafico.id, dia - (quantidade_dias - 1));
        }
        fechar_input_valor();
        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        if (cartao) atualizar_cartao(cartao);
    }

    /* ---------- ecrã Graphics ---------- */

    function abrir_graficos() {
        const ja_estava_aberto = tela_graficos.style.display === "block";
        // começa sempre no topo da página: Menus, Note Block e Calc são absolutos e saíam do sítio se a página estivesse deslocada
        window.scrollTo(0, 0);
        document.body.classList.add("modo_graficos");   // esconde as setas do treino e impede a página de rolar (desktop.css)
        tela_graficos.style.display = "block";
        renderizar_graficos();
        if (!ja_estava_aberto) lista_graficos.scrollTop = 0;
    }

    function fechar_graficos() {
        fechar_criar_grafico();
        document.body.classList.remove("modo_graficos");
        tela_graficos.style.display = "none";
    }

    function ler_ordem_graficos(graficos) {
        const ids_validos = new Set([...graficos.map(grafico => grafico.id), ID_GRAFICO_SENTIMENTO]);
        let ordem = [];
        try {
            const valor = localStorage.getItem(CHAVE_ORDEM_GRAFICOS);
            if (valor !== null) {
                const dados = JSON.parse(valor);
                if (!Array.isArray(dados)) throw new TypeError("Saved graph order must be an array.");
                ordem = [...new Set(dados.filter(id => typeof id === "string" && ids_validos.has(id)))];
            }
        } catch (erro) {
            console.error("Could not read the saved graph order:", erro);
        }

        graficos.forEach(grafico => {
            if (ordem.includes(grafico.id)) return;
            const indice_sentimento = ordem.indexOf(ID_GRAFICO_SENTIMENTO);
            if (indice_sentimento < 0) ordem.push(grafico.id);
            else ordem.splice(indice_sentimento, 0, grafico.id);
        });
        if (!ordem.includes(ID_GRAFICO_SENTIMENTO)) ordem.push(ID_GRAFICO_SENTIMENTO);
        return ordem;
    }

    function guardar_ordem_graficos(ordem) {
        try {
            localStorage.setItem(CHAVE_ORDEM_GRAFICOS, JSON.stringify(ordem));
            return true;
        } catch (erro) {
            console.error("Could not save the graph order:", erro);
            alert("Could not save data in the browser.");
            return false;
        }
    }

    function ler_inicios_linha_graficos() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_INICIOS_LINHA_GRAFICOS) || "[]");
            return new Set(Array.isArray(dados) ? dados : []);
        } catch (erro) {
            console.error("Could not read graph row positions:", erro);
            return new Set();
        }
    }

    function guardar_inicios_linha_graficos(inicios) {
        try {
            localStorage.setItem(CHAVE_INICIOS_LINHA_GRAFICOS, JSON.stringify([...inicios]));
            return true;
        } catch (erro) {
            console.error("Could not save graph row positions:", erro);
            alert("Could not save data in the browser.");
            return false;
        }
    }

    function grafico_oculto(grafico) {
        return eh_grafico_sentimento(grafico)
            ? localStorage.getItem(CHAVE_SENTIMENTO_OCULTO) === "true"
            : grafico.oculto;
    }

    // pela ordem guardada dos gráficos (a lista desliza na vertical)
    function renderizar_graficos() {
        sincronizar_graficos_com_dicionario();
        lista_graficos.innerHTML = "";
        const graficos = ler_graficos();
        const todos_os_graficos = [...graficos, criar_grafico_sentimento()];
        const graficos_por_id = new Map(todos_os_graficos.map(grafico => [grafico.id, grafico]));
        const ordenados = ler_ordem_graficos(graficos)
            .map(id => graficos_por_id.get(id))
            .filter(Boolean);
        const ocultos = ordenados.filter(grafico_oculto);
        if (ocultos.length > 0) lista_graficos.appendChild(criar_lista_graficos_ocultos(ocultos));

        const visiveis = ordenados.filter(grafico => !grafico_oculto(grafico));
        const inicios = ler_inicios_linha_graficos();
        const posicoes = posicoes_graficos(visiveis.map(grafico => grafico.id), inicios, colunas_graficos());
        visiveis.forEach((grafico, indice) => {
            const item = criar_item_grafico(grafico, indice, posicoes, inicios.has(grafico.id));
            lista_graficos.appendChild(item);
        });
        requestAnimationFrame(() => {
            if (tela_graficos.style.display === "block") atualizar_todos_os_cartoes();
        });
    }

    function criar_lista_graficos_ocultos(graficos) {
        const painel = el("section", "grafico_ocultos");
        painel.style.order = "-1";
        const pesquisa = el("input", "grafico_pesquisa_ocultos");
        pesquisa.type = "search";
        pesquisa.placeholder = "Search hidden graphs...";
        pesquisa.setAttribute("aria-label", "Search hidden graphs");
        const lista = el("div", "grafico_lista_ocultos");
        const sem_resultados = el("p", "grafico_ocultos_sem_resultados", "No hidden graphs match your search.");
        sem_resultados.hidden = true;

        graficos.forEach(grafico => {
            const linha = el("div", "grafico_oculto_item");
            const nome = el("span", "grafico_oculto_nome", nome_exibicao_grafico(grafico));
            const nome_normalizado = normalizar_texto(nome.textContent);
            linha.appendChild(nome);
            if (!eh_grafico_sentimento(grafico) && !eh_grafico_pr(grafico)) {
                const info = el("button", "grafico_botao_descricao", "+Info");
                info.type = "button";
                info.setAttribute("aria-label", `Show info for ${nome.textContent}`);
                info.addEventListener("click", () => abrir_descricao(grafico.id));
                linha.appendChild(info);
            }
            const mostrar = el("button", "grafico_botao_descricao grafico_botao_mostrar", "Show graph");
            mostrar.type = "button";
            mostrar.addEventListener("click", () => alterar_visibilidade_grafico(grafico, false));
            linha.appendChild(mostrar);
            linha.dataset.nome = nome_normalizado;
            lista.appendChild(linha);
        });

        pesquisa.addEventListener("input", () => {
            const termo = normalizar_texto(pesquisa.value.trim());
            let encontrados = 0;
            lista.querySelectorAll(".grafico_oculto_item").forEach(linha => {
                linha.hidden = !linha.dataset.nome.includes(termo);
                if (!linha.hidden) encontrados++;
            });
            sem_resultados.hidden = encontrados > 0;
        });
        painel.append(pesquisa, lista, sem_resultados);
        return painel;
    }

    function alterar_visibilidade_grafico(grafico, oculto) {
        if (!oculto) {
            const ordem = ler_ordem_graficos(ler_graficos()).filter(id => id !== grafico.id);
            const inicios = ler_inicios_linha_graficos();
            inicios.add(grafico.id);
            if (!guardar_inicios_linha_graficos(inicios)) return;
            if (!guardar_ordem_graficos([...ordem, grafico.id])) return;
        }
        if (eh_grafico_sentimento(grafico)) {
            try {
                localStorage.setItem(CHAVE_SENTIMENTO_OCULTO, String(oculto));
            } catch (erro) {
                console.error("Could not save the feeling graph visibility:", erro);
                alert("Could not save data in the browser.");
                return;
            }
        } else {
            const graficos = ler_graficos();
            const guardado = graficos.find(item => item.id === grafico.id);
            if (!guardado) return;
            guardado.oculto = oculto;
            if (!guardar_graficos(graficos)) return;
        }
        renderizar_graficos();
    }

    function colunas_graficos() {
        return window.matchMedia("(min-width: 900px)").matches ? 2 : 1;
    }

    function posicoes_graficos(ids, inicios, colunas) {
        let lugar = 0;
        return ids.map(id => {
            if (inicios.has(id) && lugar % colunas !== 0) lugar += colunas - lugar % colunas;
            const posicao = { linha: Math.floor(lugar / colunas), coluna: lugar % colunas };
            lugar++;
            return posicao;
        });
    }

    function indice_grafico_vizinho(indice, direcao, posicoes) {
        const atual = posicoes[indice];
        if (!atual) return null;
        const deslocamentos = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
        const deslocamento = deslocamentos[direcao];
        if (!deslocamento) return null;
        const destino = posicoes.findIndex(posicao =>
            posicao.linha === atual.linha + deslocamento[0] &&
            posicao.coluna === atual.coluna + deslocamento[1]
        );
        return destino < 0 ? null : destino;
    }

    function criar_item_grafico(grafico, indice, posicoes, iniciar_linha) {
        const item = el("div", "grafico_item");
        if (eh_grafico_sentimento(grafico)) item.classList.add("grafico_item_predefinido");
        item.dataset.ordem = String(indice);
        item.style.order = String(indice);
        if (iniciar_linha) item.style.gridColumnStart = "1";
        const controlos = el("div", "grafico_controlos_mover");
        controlos.setAttribute("role", "group");
        controlos.setAttribute("aria-label", `Move graphic ${nome_exibicao_grafico(grafico)}`);

        [
            ["up", "↑", "Move graphic up"],
            ["down", "↓", "Move graphic down"],
            ["left", "←", "Move graphic left"],
            ["right", "→", "Move graphic right"]
        ].forEach(([direcao, simbolo, rotulo]) => {
            const botao = el("button", "grafico_mover", simbolo);
            botao.type = "button";
            botao.dataset.direcao = direcao;
            botao.title = rotulo;
            botao.setAttribute("aria-label", rotulo);
            botao.disabled = indice_grafico_vizinho(indice, direcao, posicoes) === null;
            botao.addEventListener("click", () => mover_grafico(grafico.id, direcao));
            controlos.appendChild(botao);
        });

        item.append(controlos, criar_cartao_grafico(grafico));
        return item;
    }

    function mover_grafico(id, direcao) {
        const graficos = ler_graficos();
        const todos_os_graficos = [...graficos, criar_grafico_sentimento()];
        const graficos_por_id = new Map(todos_os_graficos.map(grafico => [grafico.id, grafico]));
        const ordem = ler_ordem_graficos(graficos);
        const visiveis = ordem
            .map(grafico_id => graficos_por_id.get(grafico_id))
            .filter(grafico => grafico && !grafico_oculto(grafico));
        const posicao = visiveis.findIndex(grafico => grafico.id === id);
        if (posicao < 0) return;
        const inicios = ler_inicios_linha_graficos();
        const posicoes = posicoes_graficos(visiveis.map(grafico => grafico.id), inicios, colunas_graficos());
        const destino = indice_grafico_vizinho(posicao, direcao, posicoes);
        if (destino === null) return;

        const id_destino = visiveis[destino].id;
        if (inicios.has(id) !== inicios.has(id_destino)) {
            const iniciar_origem = inicios.has(id);
            inicios.delete(id);
            inicios.delete(id_destino);
            inicios.add(iniciar_origem ? id_destino : id);
            if (!guardar_inicios_linha_graficos(inicios)) return;
        }

        const indice_origem_ordem = ordem.indexOf(id);
        const indice_destino_ordem = ordem.indexOf(visiveis[destino].id);
        [ordem[indice_origem_ordem], ordem[indice_destino_ordem]] =
            [ordem[indice_destino_ordem], ordem[indice_origem_ordem]];
        if (!guardar_ordem_graficos(ordem)) return;

        const itens_por_id = new Map(
            [...lista_graficos.querySelectorAll(".grafico_item")]
                .map(item => [item.querySelector(".cartao_grafico").dataset.id, item])
        );
        ordem.map(grafico_id => graficos_por_id.get(grafico_id))
            .filter(grafico => grafico && !grafico_oculto(grafico))
            .forEach((grafico, ordem_visivel) => {
            const item = itens_por_id.get(grafico.id);
            if (item) {
                item.dataset.ordem = String(ordem_visivel);
                item.style.order = String(ordem_visivel);
                item.style.gridColumnStart = inicios.has(grafico.id) ? "1" : "";
            }
        });
        atualizar_controlos_mover_graficos();
    }

    function atualizar_controlos_mover_graficos() {
        const itens = [...lista_graficos.querySelectorAll(".grafico_item")]
            .sort((a, b) => Number(a.dataset.ordem) - Number(b.dataset.ordem));
        const colunas = colunas_graficos();
        const ids = itens.map(item => item.querySelector(".cartao_grafico").dataset.id);
        const posicoes = posicoes_graficos(ids, ler_inicios_linha_graficos(), colunas);
        itens.forEach((item, indice) => {
            item.querySelectorAll(".grafico_mover").forEach(botao => {
                botao.disabled = indice_grafico_vizinho(
                    indice,
                    botao.dataset.direcao,
                    posicoes
                ) === null;
            });
        });
    }

    function redimensionar_graficos() {
        const nova_quantidade_dias = dias_visiveis();
        if (nova_quantidade_dias !== quantidade_dias_atual) {
            lista_graficos.querySelectorAll(".cartao_grafico").forEach(cartao => {
                const id = cartao.dataset.id;
                if (janelas.has(id)) {
                    janelas.set(id, janelas.get(id) + quantidade_dias_atual - nova_quantidade_dias);
                }
            });
            if (grafico_exercicio_temporario_aberto) {
                grafico_exercicio_temporario_aberto.inicio += quantidade_dias_atual - nova_quantidade_dias;
            }
            quantidade_dias_atual = nova_quantidade_dias;
        }
        if (frame_redimensionar !== null) cancelAnimationFrame(frame_redimensionar);
        frame_redimensionar = requestAnimationFrame(() => {
            frame_redimensionar = null;
            atualizar_todos_os_cartoes();
            atualizar_controlos_mover_graficos();
            renderizar_grafico_exercicio_temporario();
        });
    }

    function criar_cartao_grafico(grafico) {
        const cartao = el("section", "cartao_grafico");
        cartao.dataset.id = grafico.id;
        const nome = nome_exibicao_grafico(grafico);
        cartao.setAttribute("aria-label", `Graphic: ${nome}`);

        const topo = el("div", "cartao_grafico_topo");

        if (eh_grafico_exercicio(grafico)) {
            const botao_info = el("button", "ex_numero grafico_botao_info", "Tr");
            botao_info.type = "button";
            botao_info.setAttribute("aria-label", "Tracking exercises");
            botao_info.title = "Manage tracking exercises";
            botao_info.addEventListener("click", () => abrir_tracking_exercicios(grafico.id));
            topo.appendChild(botao_info);
        }

        const titulo = el("h3", "cartao_grafico_titulo", nome);
        titulo.title = nome;
        topo.appendChild(titulo);
        const botao_data = el("button", "grafico_botao_descricao", "Date");
        botao_data.type = "button";
        botao_data.addEventListener("click", () => abrir_data_grafico(botao_data, dia => {
            janelas.set(grafico.id, dia - dias_visiveis() + 1);
            atualizar_cartao(cartao);
        }));
        topo.appendChild(botao_data);
        if (eh_grafico_pr(grafico)) {
            const alvo = el("button", "grafico_botao_descricao grafico_botao_home", "◎");
            alvo.type = "button";
            alvo.title = "Go to best 1RM";
            alvo.setAttribute("aria-label", "Go to best 1RM");
            alvo.addEventListener("click", () => ir_ao_dia_1rm(cartao, grafico));
            topo.appendChild(alvo);
        }
        const botao_home = el("button", "grafico_botao_descricao grafico_botao_home", "⌂");
        botao_home.type = "button";
        botao_home.setAttribute("aria-label", "Go to current dates");
        botao_home.title = "Go to current dates";
        botao_home.addEventListener("click", () => voltar_janela_a_hoje(cartao));
        topo.appendChild(botao_home);
        if (!eh_grafico_pr(grafico) && !eh_grafico_sentimento(grafico)) {
            const botao_descricao = el("button", "grafico_botao_descricao", "+Info");
            botao_descricao.type = "button";
            botao_descricao.setAttribute("aria-label", "Show graph info");
            botao_descricao.addEventListener("click", () => abrir_descricao(cartao.dataset.id));
            topo.appendChild(botao_descricao);
        }
        if (eh_grafico_sentimento(grafico)) {
            const linhas_ativas = series_com_linhas.get(grafico.id) === ID_GRAFICO_SENTIMENTO;
            const botao_linhas = el(
                "button",
                "grafico_botao_linhas grafico_botao_linhas_sentimento",
                linhas_ativas ? "Hide lines" : "Show lines"
            );
            botao_linhas.type = "button";
            botao_linhas.setAttribute("aria-pressed", String(linhas_ativas));
            botao_linhas.addEventListener(
                "click",
                () => alternar_linhas_item(grafico.id, ID_GRAFICO_SENTIMENTO)
            );
            topo.appendChild(botao_linhas);
        }
        const botao_ocultar = el("button", "grafico_botao_descricao grafico_botao_ocultar", "Hide graph");
        botao_ocultar.type = "button";
        botao_ocultar.setAttribute("aria-label", `Hide graph ${nome}`);
        botao_ocultar.addEventListener("click", () => alterar_visibilidade_grafico(grafico, true));
        topo.appendChild(botao_ocultar);

        const area = el("div", "grafico_area");

        const botao_antes = el("button", "grafico_seta grafico_seta_antes", "‹ Earlier");
        botao_antes.type = "button";
        botao_antes.setAttribute("aria-label", `Show the previous ${dias_visiveis()} days`);
        botao_antes.addEventListener("click", () => mover_janela(cartao, -1));

        const intervalo = el("span", "grafico_intervalo");

        const botao_depois = el("button", "grafico_seta grafico_seta_depois", "Later ›");
        botao_depois.type = "button";
        botao_depois.setAttribute("aria-label", `Show the next ${dias_visiveis()} days`);
        botao_depois.addEventListener("click", () => mover_janela(cartao, 1));

        const navegacao = el("div", "grafico_navegacao");
        navegacao.append(botao_antes, intervalo, botao_depois);

        const erro = el("p", "grafico_erro");
        erro.setAttribute("role", "alert");

        cartao.append(topo, area, navegacao);
        if (grafico.exercicio_personalizado) {
            const painel_itens = el("div", "grafico_painel_itens");
            painel_itens.append(el("div", "grafico_itens"), criar_botoes_itens(cartao));
            cartao.appendChild(painel_itens);
        }
        if (!eh_grafico_sentimento(grafico)) cartao.appendChild(criar_formulario(cartao, grafico));
        cartao.appendChild(erro);
        return cartao;
    }

    function criar_botoes_itens(cartao) {
        const botoes = el("div", "grafico_item_adicoes");
        const adicionar = el("button", "grafico_item_adicionar", "+");
        adicionar.type = "button";
        adicionar.setAttribute("aria-label", "Add tracked item");
        adicionar.title = "Add tracked item";
        adicionar.addEventListener("click", () => abrir_editor_item(cartao.dataset.id));

        botoes.append(adicionar);
        return botoes;
    }

    // O rodapé reserva o espaço para as ações de remoção do gráfico e dos pontos.
    function criar_formulario(cartao, grafico) {
        const formulario = el("div", "grafico_formulario");

        const botao_remover_grafico = el("button", "grafico_botao_acao grafico_remover_grafico", "Remove graph");
        botao_remover_grafico.type = "button";
        botao_remover_grafico.addEventListener("click", () => abrir_remover_grafico(cartao.dataset.id));

        const botao_remover_ponto = el("button", "grafico_botao_acao grafico_remover_ponto", "Remove point");
        botao_remover_ponto.type = "button";
        botao_remover_ponto.setAttribute("aria-pressed", "false");
        botao_remover_ponto.addEventListener("click", () => clicar_remover_ponto(cartao));

        const acoes = el("div", "grafico_acoes");
        acoes.append(botao_remover_grafico, botao_remover_ponto);
        if (grafico.exercicio_personalizado) {
            const botao_editar_ponto = el(
                "button",
                "grafico_botao_acao grafico_editar_ponto",
                "Edit Point"
            );
            botao_editar_ponto.type = "button";
            botao_editar_ponto.setAttribute("aria-pressed", "false");
            botao_editar_ponto.addEventListener("click", () => clicar_editar_ponto(cartao));
            acoes.appendChild(botao_editar_ponto);
        }
        formulario.append(acoes);
        if (eh_grafico_pr(grafico)) {
            const botao_modo = el("button", "grafico_botao_acao grafico_modo_pr");
            botao_modo.type = "button";
            configurar_botao_modo_pr(botao_modo, grafico);
            botao_modo.addEventListener("click", () => alternar_modo_pr(grafico, () => atualizar_cartao(cartao)));
            formulario.appendChild(botao_modo);
        }
        return formulario;
    }

    // abrir_info_exercicio (menu_treinos.js) lê o exercício a partir da linha "exercicio_<id>":
    // este marcador escondido permite usar exatamente a mesma janela a partir dos gráficos
    function mostrar_info_exercicio(nome) {
        marcador_info._exercicio = { nome, categoria: "", musculo: "" };
        info_exercicio_aberta_por_grafico = true;
        abrir_info_exercicio("info_grafico");
        atualizar_visibilidade_menu();
    }

    function unidade_metrica_exercicio(exercicio) {
        return String(exercicio?.pr_unidade || "").trim().toLowerCase();
    }

    function abrir_tracking_exercicios(grafico_id) {
        const grafico = ler_grafico(grafico_id);
        if (!grafico || !eh_grafico_exercicio(grafico)) return;
        estado_tracking_aberto = {
            grafico_id,
            ids: ids_exercicios_rastreados(grafico).slice(),
            mesclado: grafico.exercicios_mesclados
        };
        renderizar_tracking_exercicios();
        tela_tracking_exercicios.style.display = "flex";
        atualizar_visibilidade_menu();
    }

    function fechar_tracking_exercicios() {
        tela_tracking_exercicios.style.display = "none";
        estado_tracking_aberto = null;
        fechar_adicionar_exercicio_rastreado();
        atualizar_visibilidade_menu();
    }

    function renderizar_tracking_exercicios() {
        if (!estado_tracking_aberto) return;
        const grafico = ler_grafico(estado_tracking_aberto.grafico_id);
        if (!grafico) return;
        botao_mesclar_exercicios.textContent = estado_tracking_aberto.mesclado ? "Unmerge all" : "Merge all";
        const linhas_mescladas_ativas = series_com_linhas.get(grafico.id) === SERIE_MESCLADA;
        botao_linhas_mescladas.textContent = linhas_mescladas_ativas ? "Hide lines" : "Show lines";
        botao_linhas_mescladas.hidden = !estado_tracking_aberto.mesclado;
        botao_linhas_mescladas.classList.toggle(
            "ativo",
            linhas_mescladas_ativas
        );
        botao_linhas_mescladas.setAttribute(
            "aria-pressed",
            String(linhas_mescladas_ativas)
        );
        lista_tracking_exercicios.replaceChildren();

        if (estado_tracking_aberto.ids.length === 0) {
            lista_tracking_exercicios.appendChild(el("p", "tracking_exercicios_vazio", "No exercises tracked."));
        }
        estado_tracking_aberto.ids.forEach(id => {
            const exercicio = exercicios_do_dicionario()
                .find(item => String(item.id) === String(id));
            const linha = el("div", "tracking_exercicio_linha");
            const info = el("button", "ex_numero tracking_exercicio_info", "!");
            const cor = CORES_ITENS[estado_tracking_aberto.ids.indexOf(id)] || CORES_ITENS[0];
            info.type = "button";
            info.style.setProperty("--tracking-exercise-color", cor);
            info.style.color = cor === CORES_ITENS[3] ? "#111" : "#fff";
            info.disabled = !exercicio;
            info.setAttribute("aria-label", exercicio
                ? `Show ${exercicio.nome} exercise information`
                : "Exercise information unavailable");
            info.addEventListener("click", () => mostrar_info_exercicio(exercicio.nome));
            const nome = el("span", "tracking_exercicio_nome", exercicio?.nome || `Missing exercise (${id})`);
            nome.title = nome.textContent;
            const untrack = el("button", "tracking_exercicio_untrack", "Untrack");
            untrack.type = "button";
            untrack.addEventListener("click", () => {
                estado_tracking_aberto.ids = estado_tracking_aberto.ids.filter(item => item !== id);
                if (series_com_linhas.get(grafico.id) === String(id)) remover_serie_com_linhas(grafico.id);
                atualizar_todos_os_cartoes();
                renderizar_tracking_exercicios();
            });
            linha.append(info, nome);

            if (!estado_tracking_aberto.mesclado) {
                const mostrar_linhas = el("button", "tracking_exercicio_linhas", "Show lines");
                mostrar_linhas.type = "button";
                const ativo = series_com_linhas.get(grafico.id) === String(id);
                mostrar_linhas.textContent = ativo ? "Hide lines" : "Show lines";
                mostrar_linhas.classList.toggle("ativo", ativo);
                mostrar_linhas.setAttribute("aria-pressed", String(ativo));
                mostrar_linhas.addEventListener("click", () => {
                    alternar_linhas_item(grafico.id, String(id));
                    renderizar_tracking_exercicios();
                });
                linha.appendChild(mostrar_linhas);
            }
            linha.appendChild(untrack);
            lista_tracking_exercicios.appendChild(linha);
        });

        botao_adicionar_exercicio_rastreado.disabled =
            estado_tracking_aberto.ids.length >= MAX_ITENS_GRAFICO;
    }

    function alternar_mesclagem_exercicios() {
        if (!estado_tracking_aberto) return;
        estado_tracking_aberto.mesclado = !estado_tracking_aberto.mesclado;
        remover_serie_com_linhas(estado_tracking_aberto.grafico_id);
        atualizar_todos_os_cartoes();
        renderizar_tracking_exercicios();
    }

    function confirmar_tracking_exercicios() {
        if (!estado_tracking_aberto) return;
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === estado_tracking_aberto.grafico_id);
        if (!grafico) return;
        grafico.exercicios_rastreados = [...new Set(estado_tracking_aberto.ids.map(String))]
            .slice(0, MAX_ITENS_GRAFICO);
        grafico.exercicio_id = grafico.exercicios_rastreados[0] ?? null;
        grafico.exercicios_mesclados = estado_tracking_aberto.mesclado;
        grafico.exercicios_rastreamento_configurado = true;
        if (!guardar_graficos(lista)) return;

        const serie_ativa = series_com_linhas.get(grafico.id);
        if ((grafico.exercicios_mesclados && serie_ativa !== SERIE_MESCLADA) ||
            (!grafico.exercicios_mesclados &&
                (serie_ativa === SERIE_MESCLADA || !grafico.exercicios_rastreados.includes(serie_ativa)))) {
            remover_serie_com_linhas(grafico.id);
        }
        fechar_tracking_exercicios();
        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        if (cartao) atualizar_cartao(cartao);
    }

    function exercicios_compativeis_para_rastrear() {
        if (!estado_tracking_aberto) return [];
        const grafico = ler_grafico(estado_tracking_aberto.grafico_id);
        if (!grafico) return [];
        const unidade_base = String(grafico.unidade_eixo_y || "").trim().toLowerCase();
        return exercicios_ordenados().filter(exercicio =>
            !estado_tracking_aberto.ids.includes(String(exercicio.id)) &&
            unidade_metrica_exercicio(exercicio) === unidade_base
        );
    }

    function abrir_adicionar_exercicio_rastreado() {
        if (!estado_tracking_aberto || estado_tracking_aberto.ids.length >= MAX_ITENS_GRAFICO) return;
        exercicios_para_rastrear = exercicios_compativeis_para_rastrear();
        exercicio_a_adicionar = null;
        campo_pesquisa_exercicio_rastreado.value = "";
        erro_adicionar_exercicio_rastreado.textContent = exercicios_para_rastrear.length
            ? ""
            : "No compatible exercises available.";
        erro_adicionar_exercicio_rastreado.style.display = exercicios_para_rastrear.length ? "none" : "block";
        preencher_select_exercicios_rastreados();
        esconder_sugestoes_exercicio_rastreado();
        tela_adicionar_exercicio_rastreado.style.display = "flex";
        campo_pesquisa_exercicio_rastreado.focus();
    }

    function fechar_adicionar_exercicio_rastreado() {
        tela_adicionar_exercicio_rastreado.style.display = "none";
        campo_pesquisa_exercicio_rastreado.value = "";
        exercicio_a_adicionar = null;
        esconder_sugestoes_exercicio_rastreado();
    }

    function preencher_select_exercicios_rastreados() {
        lista_exercicios_rastreados.replaceChildren(
            new Option(exercicios_para_rastrear.length ? "Choose an exercise" : "No compatible exercises", "")
        );
        exercicios_para_rastrear.forEach((exercicio, indice) => {
            lista_exercicios_rastreados.appendChild(new Option(exercicio.nome, String(indice)));
        });
        lista_exercicios_rastreados.disabled = exercicios_para_rastrear.length === 0;
        botao_confirmar_adicionar_exercicio_rastreado.disabled = exercicios_para_rastrear.length === 0;
    }

    function esconder_sugestoes_exercicio_rastreado() {
        sugestoes_exercicio_rastreado.replaceChildren();
        sugestoes_exercicio_rastreado.style.display = "none";
    }

    function escolher_exercicio_a_rastrear(exercicio) {
        exercicio_a_adicionar = exercicio;
        campo_pesquisa_exercicio_rastreado.value = exercicio.nome;
        lista_exercicios_rastreados.value = String(exercicios_para_rastrear.indexOf(exercicio));
        esconder_sugestoes_exercicio_rastreado();
        erro_adicionar_exercicio_rastreado.style.display = "none";
    }

    function atualizar_sugestoes_exercicio_rastreado() {
        const termo = campo_pesquisa_exercicio_rastreado.value.trim();
        esconder_sugestoes_exercicio_rastreado();
        exercicio_a_adicionar = null;
        lista_exercicios_rastreados.value = "";
        if (!termo) return;
        const resultados = exercicios_para_rastrear.filter(ex => corresponde_pesquisa(ex, termo));
        sugestoes_exercicio_rastreado.style.display = "block";
        if (resultados.length === 0) {
            sugestoes_exercicio_rastreado.appendChild(el("div", "ex_vazio", "No compatible exercises found."));
            return;
        }
        resultados.forEach(ex => {
            const opcao = el("div", "ex_sugestao");
            opcao.append(el("span", "", ex.nome), el("small", "", detalhes_do_exercicio(ex)));
            opcao.addEventListener("click", () => escolher_exercicio_a_rastrear(ex));
            sugestoes_exercicio_rastreado.appendChild(opcao);
        });
    }

    function confirmar_adicionar_exercicio_rastreado() {
        if (!estado_tracking_aberto) return;
        if (!exercicio_a_adicionar) {
            erro_adicionar_exercicio_rastreado.textContent = "Choose a compatible exercise.";
            erro_adicionar_exercicio_rastreado.style.display = "block";
            return;
        }
        if (estado_tracking_aberto.ids.length >= MAX_ITENS_GRAFICO ||
            !exercicios_compativeis_para_rastrear().some(ex => String(ex.id) === String(exercicio_a_adicionar.id))) {
            erro_adicionar_exercicio_rastreado.textContent = "This exercise can no longer be added.";
            erro_adicionar_exercicio_rastreado.style.display = "block";
            return;
        }
        estado_tracking_aberto.ids.push(String(exercicio_a_adicionar.id));
        fechar_adicionar_exercicio_rastreado();
        renderizar_tracking_exercicios();
    }

    /* ---------- janela Create graphic ---------- */

    function abrir_criar_grafico(tipo = "custom") {
        tipo_criacao_grafico = tipo;
        exercicios_disponiveis = tipo === "pr"
            ? exercicios_ordenados().filter(exercicio_tem_dados_pr)
            : tipo === "exercise" ? exercicios_ordenados() : [];
        if (tipo === "exercise" || tipo === "pr") preencher_lista_exercicios();
        repor_formulario();
        tela_criar.style.display = "flex";
        (tipo === "exercise"
            ? campo_nome_exercicio
            : tipo === "pr" ? campo_pesquisa : campo_nome_custom).focus();
    }

    function fechar_criar_grafico() {
        tela_criar.style.display = "none";
        repor_formulario();
    }

    function repor_formulario() {
        const personalizado = tipo_criacao_grafico === "custom";
        const grafico_pr = tipo_criacao_grafico === "pr";
        titulo_criar.textContent = personalizado
            ? "Create custom graph"
            : grafico_pr ? "Create 1RM graph" : "Create exercise graph";
        tela_criar.classList.toggle("modo_custom", personalizado);
        tela_criar.classList.toggle("modo_pr", grafico_pr);
        campo_nome_custom_container.hidden = !personalizado;
        campo_nome_eixo_y_custom_container.hidden = !personalizado;
        campo_escala_y_custom_container.hidden = !personalizado;
        campo_nome_exercicio_container.hidden = personalizado || grafico_pr;
        campo_exercicio_container.hidden = personalizado;
        campo_criterio_1rm_container.hidden = !grafico_pr;
        campo_criterio_1rm.value = "highest";
        campo_descricao_container.hidden = grafico_pr;
        campo_nome_custom.value = "";
        campo_nome_eixo_y_custom.value = NOME_EIXO_Y_PADRAO;
        seletor_escala_y_custom.value = "flexible";
        campo_limite_y_custom.value = "";
        atualizar_visibilidade_limite_escala(seletor_escala_y_custom, campo_limite_y_custom);
        campo_nome_exercicio.value = "";
        campo_pesquisa.value = "";
        exercicio_escolhido = null;
        lista_exercicios.value = "";
        campo_descricao.value = "";
        esconder_sugestoes();
        mostrar_erro("");
    }

    function preencher_lista_exercicios() {
        lista_exercicios.innerHTML = "";
        const texto_padrao = exercicios_disponiveis.length > 0
            ? "Or choose from all exercises"
            : tipo_criacao_grafico === "pr"
                ? "No exercises with a 1RM in the dictionary yet"
                : "No exercises in the dictionary yet";
        lista_exercicios.appendChild(new Option(texto_padrao, ""));
        exercicios_disponiveis.forEach((ex, indice) => {
            lista_exercicios.appendChild(new Option(ex.nome, String(indice)));
        });
    }

    function mostrar_erro(texto) {
        erro_criar.textContent = texto;
        erro_criar.style.display = texto ? "block" : "none";
    }

    function atualizar_visibilidade_limite_escala(seletor, campo) {
        const escala_fixa = seletor.value === "fixed";
        campo.hidden = !escala_fixa;
        campo.required = escala_fixa;
    }

    function esconder_sugestoes() {
        caixa_sugestoes.innerHTML = "";
        caixa_sugestoes.style.display = "none";
    }

    // recomendações para escolher exercícios do dicionário
    function atualizar_sugestoes() {
        const termo = campo_pesquisa.value.trim();
        caixa_sugestoes.innerHTML = "";
        if (!termo) {
            caixa_sugestoes.style.display = "none";
            return;
        }
        caixa_sugestoes.style.display = "block";

        const resultados = exercicios_disponiveis.filter(ex => corresponde_pesquisa(ex, termo));
        if (resultados.length === 0) {
            const vazio = el("div", "ex_vazio", exercicios_disponiveis.length === 0
                ? "No exercises created yet (see Dictionary of exercises)"
                : "No exercises found");
            caixa_sugestoes.appendChild(vazio);
        }

        resultados.forEach(ex => {
            const item = el("div", "ex_sugestao");
            if (exercicio_escolhido && exercicio_escolhido.nome === ex.nome) item.classList.add("escolhida");

            const nome = el("span", "", ex.nome);
            const detalhes = el("small", "", detalhes_do_exercicio(ex));

            item.append(nome, detalhes);
            item.addEventListener("click", () => escolher_exercicio(ex));
            caixa_sugestoes.appendChild(item);
        });

    }

    function escolher_exercicio(ex) {
        exercicio_escolhido = ex;
        campo_pesquisa.value = ex.nome;
        lista_exercicios.value = String(exercicios_disponiveis.indexOf(ex));
        esconder_sugestoes();
        mostrar_erro("");
    }

    function guardar_grafico() {
        const personalizado = tipo_criacao_grafico === "custom";
        const grafico_pr = tipo_criacao_grafico === "pr";
        const ex = personalizado ? null : exercicio_escolhido;
        const nome = personalizado
            ? campo_nome_custom.value.trim()
            : grafico_pr ? String(ex?.nome || "").trim() : campo_nome_exercicio.value.trim();
        if (!personalizado && (!ex || (grafico_pr && !exercicio_tem_dados_pr(ex)))) {
            mostrar_erro(grafico_pr
                ? "Choose an exercise with a 1RM from the dictionary."
                : "Choose an exercise to track from the dictionary.");
            campo_pesquisa.focus();
            return;
        }
        if (!nome) {
            mostrar_erro("Enter a graph name.");
            (personalizado
                ? campo_nome_custom
                : grafico_pr ? campo_pesquisa : campo_nome_exercicio).focus();
            return;
        }
        if (!grafico_pr && nome.length > 40) {
            mostrar_erro("Graph names can be up to 40 characters long.");
            (personalizado ? campo_nome_custom : campo_nome_exercicio).focus();
            return;
        }
        const escala_y_modo = personalizado ? seletor_escala_y_custom.value : "flexible";
        const limite_eixo_y = escala_y_modo === "fixed" ? campo_limite_y_custom.valueAsNumber : null;
        if (personalizado && escala_y_modo === "fixed" &&
            (!Number.isFinite(limite_eixo_y) || limite_eixo_y <= 0)) {
            mostrar_erro("Enter a Y-axis maximum greater than 0.");
            campo_limite_y_custom.focus();
            return;
        }

        const lista = ler_graficos();
        const id = gerar_id();
        const ordem = ler_ordem_graficos(lista);
        lista.push({
            id,
            nome,
            tipo_grafico: grafico_pr ? "pr" : "",
            criterio_1rm: grafico_pr ? campo_criterio_1rm.value : "highest",
            descricao: grafico_pr ? "" : campo_descricao.value.trim(),
            nome_eixo_y: personalizado
                ? campo_nome_eixo_y_custom.value.trim() || NOME_EIXO_Y_PADRAO
                : "Volume",
            escala_y_modo,
            limite_eixo_y,
            exercicio_id: ex ? ex.id : null,
            exercicios_rastreados: ex ? [String(ex.id)] : [],
            unidade_eixo_y: ex?.pr_unidade || "",
            exercicios_mesclados: false,
            exercicios_rastreamento_configurado: !personalizado,
            pontos_excluidos: [],
            exercicio_personalizado: personalizado,
            itens: grafico_pr
                ? []
                : [{ id: gerar_id(), nome, visivel: true, modo_valor: "single", pontos: [] }]
        });
        if (!guardar_graficos(lista)) return;
        guardar_ordem_graficos([...ordem, id]);

        fechar_criar_grafico();
        renderizar_graficos();

        // mostra o cartão novo (fica no fim da lista) sem mexer na página
        const novo = lista_graficos.lastElementChild;
        if (novo) {
            const fim = novo.offsetTop + novo.offsetHeight;
            if (fim > lista_graficos.scrollTop + lista_graficos.clientHeight) {
                lista_graficos.scrollTop = fim - lista_graficos.clientHeight;
            }
        }
    }

    /* ---------- janela Remove graph (com aviso e confirmação) ---------- */

    function abrir_remover_grafico(id) {
        const grafico = ler_grafico(id);
        if (!grafico) return;
        grafico_a_remover = id;
        nome_remover.textContent = grafico.nome;
        tela_remover.style.display = "flex";
        botao_cancelar_remover.focus();
    }

    function fechar_remover_grafico() {
        tela_remover.style.display = "none";
        grafico_a_remover = null;
    }

    function confirmar_remover_grafico() {
        if (grafico_a_remover === null) return;
        const id = grafico_a_remover;
        const lista = ler_graficos().filter(item => item.id !== id);
        if (!guardar_graficos(lista)) return;
        const inicios = ler_inicios_linha_graficos();
        if (inicios.delete(id)) guardar_inicios_linha_graficos(inicios);
        janelas.delete(id);
        estados_cartoes.delete(id);
        remover_serie_com_linhas(id);
        fechar_remover_grafico();
        renderizar_graficos();
    }

    botao_cancelar_remover.addEventListener("click", fechar_remover_grafico);
    botao_confirmar_remover.addEventListener("click", confirmar_remover_grafico);
    seletor_escala_y_custom.addEventListener("change", () =>
        atualizar_visibilidade_limite_escala(seletor_escala_y_custom, campo_limite_y_custom)
    );
    seletor_editar_escala_y.addEventListener("change", () =>
        atualizar_visibilidade_limite_escala(seletor_editar_escala_y, campo_editar_limite_y)
    );
    botao_cancelar_item.addEventListener("click", fechar_editor_item);
    botao_guardar_item.addEventListener("click", guardar_nome_item);
    botao_cancelar_remover_item.addEventListener("click", fechar_confirmacao_remover_item);
    botao_confirmar_remover_item.addEventListener("click", confirmar_remover_item);
    botao_cancelar_input_valor.addEventListener("click", fechar_input_valor);
    botao_remover_ponto_por_data.addEventListener("click", abrir_confirmacao_remover_ponto_por_data);
    botao_cancelar_remover_ponto_por_data.addEventListener("click", fechar_confirmacao_remover_ponto_por_data);
    botao_confirmar_remover_ponto_por_data.addEventListener("click", confirmar_remover_ponto_por_data);
    botao_modo_pr_temporario.addEventListener("click", () => {
        const estado = grafico_exercicio_temporario_aberto;
        if (estado) alternar_modo_pr(estado.grafico_pr, renderizar_grafico_exercicio_temporario);
    });
    document.getElementById("botao_alvo_pr_temporario").addEventListener("click", () => {
        const estado = grafico_exercicio_temporario_aberto;
        if (!estado) return;
        const melhor = estado.dados_pr.pontos.reduce((a, b) => !a || b.y > a.y ? b : a, null);
        if (!melhor) return;
        estado.inicio_pr = melhor.dia - dias_visiveis() + 1;
        renderizar_grafico_exercicio_temporario();
    });
    botao_remover_pr_temporario.addEventListener("click", clicar_remover_pr_temporario);
    botao_fechar_grafico_exercicio_temporario.addEventListener(
        "click",
        fechar_grafico_exercicio_temporario
    );
    botao_home_grafico_exercicio_temporario.addEventListener("click", () =>
        voltar_grafico_exercicio_temporario_a_hoje("inicio")
    );
    botao_home_grafico_pr_exercicio_temporario.addEventListener("click", () =>
        voltar_grafico_exercicio_temporario_a_hoje("inicio_pr")
    );
    botao_grafico_exercicio_temporario_antes.addEventListener(
        "click",
        () => mover_janela_grafico_exercicio_temporario(-1)
    );
    botao_grafico_exercicio_temporario_depois.addEventListener(
        "click",
        () => mover_janela_grafico_exercicio_temporario(1)
    );
    botao_grafico_pr_exercicio_temporario_antes.addEventListener(
        "click",
        () => mover_janela_grafico_pr_exercicio_temporario(-1)
    );
    botao_grafico_pr_exercicio_temporario_depois.addEventListener(
        "click",
        () => mover_janela_grafico_pr_exercicio_temporario(1)
    );
    tela_grafico_exercicio_temporario.addEventListener("click", evento => {
        if (evento.target === tela_grafico_exercicio_temporario) {
            fechar_grafico_exercicio_temporario();
        }
    });
    formulario_input_valor.addEventListener("submit", submeter_input_valor);
    seletor_tipo_valor.addEventListener("change", atualizar_campos_tipo_valor);
    campo_nome_item.addEventListener("keydown", evento => {
        if (evento.key === "Enter") {
            evento.preventDefault();
            guardar_nome_item();
        }
    });

    /* ---------- janela +Info (nome e descrição) ---------- */

    function abrir_descricao(id) {
        const grafico = ler_grafico(id);
        if (!grafico) return;
        grafico_descricao_aberto = id;
        mostrar_descricao_em_leitura(grafico);
        tela_descricao.style.display = "flex";
        botao_editar_descricao.focus();
    }

    function mostrar_descricao_em_leitura(grafico) {
        const eh_personalizado = grafico.exercicio_personalizado === true;
        campo_editar_nome_descricao.value = grafico.nome;
        campo_editar_nome_descricao.readOnly = true;
        texto_nome_eixo_y_descricao.textContent =
            `Y-axis name: ${grafico.nome_eixo_y || NOME_EIXO_Y_PADRAO}`;
        texto_nome_eixo_y_descricao.hidden = !eh_personalizado;
        texto_escala_y_descricao.textContent = grafico.escala_y_modo === "fixed"
            ? `Y-axis scale: Set scale (0 to ${formatar_valor_exato(grafico.limite_eixo_y)})`
            : "Y-axis scale: Flexible scale";
        texto_escala_y_descricao.hidden = !eh_personalizado;
        rotulo_editar_nome_eixo_y.hidden = true;
        campo_editar_nome_eixo_y.value = grafico.nome_eixo_y || NOME_EIXO_Y_PADRAO;
        campo_editar_nome_eixo_y.hidden = true;
        rotulo_editar_escala_y.hidden = true;
        seletor_editar_escala_y.hidden = true;
        campo_editar_limite_y.hidden = true;
        texto_descricao.textContent = grafico.descricao || "No description yet.";
        texto_descricao.classList.toggle("sem_descricao", !grafico.descricao);
        rotulo_editar_descricao.hidden = true;
        erro_descricao.hidden = true;
        erro_descricao.textContent = "";
        texto_descricao.hidden = false;
        campo_editar_descricao.hidden = true;
        botao_editar_descricao.hidden = false;
        botao_guardar_descricao.hidden = true;
        botao_cancelar_descricao.hidden = true;
    }

    function entrar_edicao_descricao() {
        const grafico = ler_grafico(grafico_descricao_aberto);
        if (!grafico) return;
        campo_editar_nome_descricao.value = grafico.nome;
        campo_editar_nome_descricao.readOnly = false;
        const eh_personalizado = grafico.exercicio_personalizado === true;
        rotulo_editar_nome_eixo_y.hidden = !eh_personalizado;
        campo_editar_nome_eixo_y.hidden = !eh_personalizado;
        rotulo_editar_escala_y.hidden = !eh_personalizado;
        seletor_editar_escala_y.hidden = !eh_personalizado;
        seletor_editar_escala_y.value = grafico.escala_y_modo;
        campo_editar_limite_y.value = grafico.escala_y_modo === "fixed"
            ? String(grafico.limite_eixo_y)
            : "";
        atualizar_visibilidade_limite_escala(seletor_editar_escala_y, campo_editar_limite_y);
        texto_nome_eixo_y_descricao.hidden = true;
        campo_editar_nome_eixo_y.value = grafico.nome_eixo_y || NOME_EIXO_Y_PADRAO;
        rotulo_editar_descricao.hidden = false;
        erro_descricao.hidden = true;
        erro_descricao.textContent = "";
        campo_editar_descricao.value = grafico.descricao;
        texto_descricao.hidden = true;
        campo_editar_descricao.hidden = false;
        botao_editar_descricao.hidden = true;
        botao_guardar_descricao.hidden = false;
        botao_cancelar_descricao.hidden = false;
        campo_editar_nome_descricao.focus();
        campo_editar_nome_descricao.select();
    }

    function guardar_descricao() {
        const lista = ler_graficos();
        const grafico = lista.find(item => item.id === grafico_descricao_aberto);
        if (!grafico) return;
        const nome = campo_editar_nome_descricao.value.trim();
        if (!nome) {
            erro_descricao.textContent = "Enter a graph name.";
            erro_descricao.hidden = false;
            campo_editar_nome_descricao.focus();
            return;
        }
        if (nome.length > 40) {
            erro_descricao.textContent = "Graph names can be up to 40 characters long.";
            erro_descricao.hidden = false;
            campo_editar_nome_descricao.focus();
            return;
        }
        const nome_eixo_y = campo_editar_nome_eixo_y.value.trim() || NOME_EIXO_Y_PADRAO;
        if (nome_eixo_y.length > 40) {
            erro_descricao.textContent = "Y-axis names can be up to 40 characters long.";
            erro_descricao.hidden = false;
            campo_editar_nome_eixo_y.focus();
            return;
        }
        const escala_y_modo = seletor_editar_escala_y.value;
        const limite_eixo_y = escala_y_modo === "fixed" ? campo_editar_limite_y.valueAsNumber : null;
        if (grafico.exercicio_personalizado && escala_y_modo === "fixed" &&
            (!Number.isFinite(limite_eixo_y) || limite_eixo_y <= 0)) {
            erro_descricao.textContent = "Enter a Y-axis maximum greater than 0.";
            erro_descricao.hidden = false;
            campo_editar_limite_y.focus();
            return;
        }
        grafico.nome = nome;
        grafico.descricao = campo_editar_descricao.value.trim();
        if (grafico.exercicio_personalizado) {
            grafico.nome_eixo_y = nome_eixo_y;
            grafico.escala_y_modo = escala_y_modo;
            grafico.limite_eixo_y = limite_eixo_y;
        }
        if (!guardar_graficos(lista)) return;
        mostrar_descricao_em_leitura(grafico);
        const cartao = [...lista_graficos.querySelectorAll(".cartao_grafico")]
            .find(elemento => elemento.dataset.id === grafico.id);
        if (cartao) {
            const titulo = cartao.querySelector(".cartao_grafico_titulo");
            titulo.textContent = grafico.nome;
            titulo.title = grafico.nome;
            cartao.setAttribute("aria-label", `Graphic: ${grafico.nome}`);
            const controlos = cartao.parentElement.querySelector(".grafico_controlos_mover");
            if (controlos) controlos.setAttribute("aria-label", `Move graphic ${grafico.nome}`);
            atualizar_cartao(cartao);
        }
    }

    function cancelar_edicao_descricao() {
        const grafico = ler_grafico(grafico_descricao_aberto);
        if (grafico) mostrar_descricao_em_leitura(grafico);
    }

    function fechar_descricao() {
        tela_descricao.style.display = "none";
        grafico_descricao_aberto = null;
    }

    botao_editar_descricao.addEventListener("click", entrar_edicao_descricao);
    botao_guardar_descricao.addEventListener("click", guardar_descricao);
    botao_cancelar_descricao.addEventListener("click", cancelar_edicao_descricao);
    botao_fechar_descricao.addEventListener("click", fechar_descricao);
    // Escape fecha a janela (o foco pode já ter saído dela, por isso ouve-se no documento)
    document.addEventListener("keydown", evento => {
        if (evento.key !== "Escape") return;
        if (tela_data.style.display === "flex") {
            fechar_data_grafico();
            return;
        }
        if (tela_grafico_exercicio_temporario.style.display === "flex") {
            fechar_grafico_exercicio_temporario();
            return;
        }
        if (tela_confirmar_remover_ponto_por_data.style.display === "flex") {
            fechar_confirmacao_remover_ponto_por_data();
            return;
        }
        if (tela_adicionar_exercicio_rastreado.style.display === "flex") {
            fechar_adicionar_exercicio_rastreado();
            return;
        }
        if (tela_tracking_exercicios.style.display === "flex") {
            fechar_tracking_exercicios();
            return;
        }
        if (tela_descricao.style.display === "flex") fechar_descricao();
        if (tela_remover.style.display === "flex") fechar_remover_grafico();
        if (tela_item.style.display === "flex") fechar_editor_item();
        if (tela_remover_item.style.display === "flex") fechar_confirmacao_remover_item();
        if (tela_input_valor.style.display === "flex") fechar_input_valor();
    });

    /* ---------- ligações ---------- */

    campo_pesquisa.addEventListener("input", () => {
        if (tipo_criacao_grafico !== "exercise" && tipo_criacao_grafico !== "pr") return;
        // escrever de novo desfaz a escolha anterior
        exercicio_escolhido = null;
        lista_exercicios.value = "";
        mostrar_erro("");
        atualizar_sugestoes();
    });

    campo_pesquisa.addEventListener("keydown", evento => {
        if (evento.key === "Escape") esconder_sugestoes();
        if (evento.key === "Enter" &&
            (tipo_criacao_grafico === "exercise" || tipo_criacao_grafico === "pr") &&
            caixa_sugestoes.style.display === "block") {
            const primeiro = caixa_sugestoes.querySelector(".ex_sugestao");
            if (primeiro) {
                evento.preventDefault();
                primeiro.click();
            }
        }
    });

    campo_nome_custom.addEventListener("input", () => mostrar_erro(""));
    campo_nome_custom.addEventListener("keydown", evento => {
        if (evento.key === "Enter") {
            evento.preventDefault();
            guardar_grafico();
        }
    });
    campo_nome_exercicio.addEventListener("input", () => mostrar_erro(""));
    campo_nome_exercicio.addEventListener("keydown", evento => {
        if (evento.key === "Enter") {
            evento.preventDefault();
            campo_pesquisa.focus();
        }
    });

    // clicar fora da pesquisa fecha as sugestões
    document.addEventListener("click", evento => {
        if (caixa_sugestoes.style.display === "block" && !campo_pesquisa.parentElement.contains(evento.target)) {
            esconder_sugestoes();
        }
        if (sugestoes_exercicio_rastreado.style.display === "block" &&
            !campo_pesquisa_exercicio_rastreado.parentElement.contains(evento.target)) {
            esconder_sugestoes_exercicio_rastreado();
        }
    });

    lista_exercicios.addEventListener("change", () => {
        if (lista_exercicios.value === "") {
            exercicio_escolhido = null;
            return;
        }
        escolher_exercicio(exercicios_disponiveis[Number(lista_exercicios.value)]);
    });
    campo_pesquisa_exercicio_rastreado.addEventListener("input", atualizar_sugestoes_exercicio_rastreado);
    campo_pesquisa_exercicio_rastreado.addEventListener("keydown", evento => {
        if (evento.key === "Escape") esconder_sugestoes_exercicio_rastreado();
        if (evento.key === "Enter" && sugestoes_exercicio_rastreado.style.display === "block") {
            const primeiro = sugestoes_exercicio_rastreado.querySelector(".ex_sugestao");
            if (primeiro) {
                evento.preventDefault();
                primeiro.click();
            }
        }
    });
    lista_exercicios_rastreados.addEventListener("change", () => {
        if (lista_exercicios_rastreados.value === "") {
            exercicio_a_adicionar = null;
            return;
        }
        escolher_exercicio_a_rastrear(exercicios_para_rastrear[Number(lista_exercicios_rastreados.value)]);
    });

    botao_adicionar.addEventListener("click", () => abrir_criar_grafico("custom"));
    botao_adicionar_exercicio.addEventListener("click", () => abrir_criar_grafico("exercise"));
    botao_adicionar_pr.addEventListener("click", () => abrir_criar_grafico("pr"));
    botao_fechar_criar.addEventListener("click", fechar_criar_grafico);
    botao_guardar.addEventListener("click", guardar_grafico);
    botao_fechar_tracking_exercicios.addEventListener("click", fechar_tracking_exercicios);
    botao_mesclar_exercicios.addEventListener("click", alternar_mesclagem_exercicios);
    botao_linhas_mescladas.addEventListener("click", () => {
        if (!estado_tracking_aberto) return;
        alternar_linhas_item(estado_tracking_aberto.grafico_id, SERIE_MESCLADA);
        renderizar_tracking_exercicios();
    });
    botao_adicionar_exercicio_rastreado.addEventListener("click", abrir_adicionar_exercicio_rastreado);
    botao_confirmar_tracking_exercicios.addEventListener("click", confirmar_tracking_exercicios);
    botao_fechar_adicionar_exercicio_rastreado.addEventListener("click", fechar_adicionar_exercicio_rastreado);
    botao_cancelar_adicionar_exercicio_rastreado.addEventListener("click", fechar_adicionar_exercicio_rastreado);
    botao_confirmar_adicionar_exercicio_rastreado.addEventListener("click", confirmar_adicionar_exercicio_rastreado);
    tela_tracking_exercicios.addEventListener("click", evento => {
        if (evento.target === tela_tracking_exercicios) fechar_tracking_exercicios();
    });
    tela_adicionar_exercicio_rastreado.addEventListener("click", evento => {
        if (evento.target === tela_adicionar_exercicio_rastreado) fechar_adicionar_exercicio_rastreado();
    });
    window.addEventListener("resize", redimensionar_graficos);
    window.exercicio_compativel_para_grafico = exercicio =>
        Boolean(exercicio && tabela_compativel_para_grafico(exercicio.tabela));
    window.abrir_grafico_exercicio_temporario = abrir_grafico_exercicio_temporario;
    window.repor_ponto_pr_exercicio = repor_ponto_pr_exercicio;

    // Menus > Workout schedule / Dictionary of exercises sai do ecrã Graphics
    document.querySelectorAll(".opcoes a").forEach(link => {
        if (/abrir_calendario|abrir_dicionario_exercicios/.test(link.getAttribute("onclick") || "")) {
            link.addEventListener("click", fechar_graficos);
        }
    });

    window.abrir_graficos = abrir_graficos;
})();
