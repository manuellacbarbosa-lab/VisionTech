/* =====================================
   BANCO DE DADOS - SUPABASE
   Substitui o antigo IndexedDB.
   Mantém os mesmos nomes de função usados
   em script.js e receitas.js.
===================================== */

if (SUPABASE_URL.startsWith("COLE_AQUI") || SUPABASE_ANON_KEY.startsWith("COLE_AQUI")) {
    alert("Configure a URL e a chave do Supabase no arquivo supabase-config.js");
}

const clienteSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function lancarSeErro(erro) {
    if (erro) throw erro;
}

/* ---------- PRODUTOS ---------- */

function produtoDoBanco(linha) {
    return {
        id: linha.id,
        nome: linha.nome,
        lote: linha.lote,
        categoria: linha.categoria,
        quantidade: linha.quantidade,
        validade: linha.validade,
        qualidade: linha.qualidade || [],
        foto: linha.foto,
        dataCadastro: linha.data_cadastro
    };
}

async function salvarNoBanco(produto) {
    const { data, error } = await clienteSupabase
        .from("Produtos")
        .insert([{
            nome: produto.nome,
            lote: produto.lote,
            categoria: produto.categoria,
            quantidade: produto.quantidade,
            validade: produto.validade,
            qualidade: produto.qualidade,
            foto: produto.foto,
            data_cadastro: produto.dataCadastro
        }])
        .select("id")
        .single();

    lancarSeErro(error);
    return data.id;
}

async function buscarNoBanco() {
    const { data, error } = await clienteSupabase
        .from("Produtos")
        .select("*")
        .order("id", { ascending: true });

    lancarSeErro(error);
    return data.map(produtoDoBanco);
}

async function buscarProdutosRelatorio() {
    return buscarNoBanco();
}

async function removerDoBanco(id) {
    const { error } = await clienteSupabase
        .from("Produtos")
        .delete()
        .eq("id", Number(id));

    lancarSeErro(error);
}

/* ---------- RECEITAS ---------- */

function receitaDoBanco(linha) {
    return {
        id: linha.id,
        titulo: linha.titulo,
        rendimento: linha.rendimento,
        ingredientes: linha.ingredientes,
        preparo: linha.preparo,
        dataCadastro: linha.data_cadastro,
        dataAtualizacao: linha.data_atualizacao
    };
}

async function salvarReceitaBanco(receita) {
    const linha = {
        titulo: receita.titulo,
        rendimento: receita.rendimento,
        ingredientes: receita.ingredientes,
        preparo: receita.preparo,
        data_atualizacao: receita.dataAtualizacao
    };

    if (receita.id) {
        const { error } = await clienteSupabase
            .from("Receitas")
            .update(linha)
            .eq("id", receita.id);

        lancarSeErro(error);
        return receita.id;
    }

    linha.data_cadastro = receita.dataCadastro;

    const { data, error } = await clienteSupabase
        .from("Receitas")
        .insert([linha])
        .select("id")
        .single();

    lancarSeErro(error);
    return data.id;
}

async function buscarReceitasBanco() {
    const { data, error } = await clienteSupabase
        .from("Receitas")
        .select("*")
        .order("id", { ascending: true });

    lancarSeErro(error);
    return data.map(receitaDoBanco);
}

async function removerReceitaBanco(id) {
    const { error } = await clienteSupabase
        .from("Receitas")
        .delete()
        .eq("id", Number(id));

    lancarSeErro(error);
}


/* =====================================
   AUTENTICAÇÃO - SUPABASE AUTH
===================================== */

async function obterSessao() {
    const { data, error } = await clienteSupabase.auth.getSession();
    lancarSeErro(error);
    return data.session;
}

// Páginas internas: se não houver login, volta para a tela de entrada
async function exigirLogin() {
    const sessao = await obterSessao();

    if (!sessao) {
        window.location.replace("index.html");
        return null;
    }

    return sessao;
}

async function entrarComEmail(email, senha) {
    const { data, error } = await clienteSupabase.auth.signInWithPassword({
        email: email,
        password: senha
    });

    lancarSeErro(error);
    return data.session;
}

// Retorna a sessão, ou null se o Supabase exigir confirmação por e-mail
async function criarConta(nome, email, senha) {
    const { data, error } = await clienteSupabase.auth.signUp({
        email: email,
        password: senha,
        options: { data: { nome: nome } }
    });

    lancarSeErro(error);
    return data.session;
}

async function sairDaConta() {
    const { error } = await clienteSupabase.auth.signOut();
    lancarSeErro(error);
}

function traduzirErroAuth(erro) {
    const mensagem = String(erro && erro.message || "").toLowerCase();

    if (mensagem.includes("invalid login")) return "E-mail ou senha incorretos.";
    if (mensagem.includes("already registered")) return "Este e-mail já possui cadastro.";
    if (mensagem.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar (veja sua caixa de entrada).";
    if (mensagem.includes("rate limit")) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
    if (mensagem.includes("password")) return "A senha não atende aos requisitos (mínimo de 6 caracteres).";

    return "Não foi possível concluir. Tente novamente.";
}
