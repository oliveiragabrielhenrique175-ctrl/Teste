// ============================================
// SCRIPT.JS - LOJA POKÉMON CARRINHO AVANÇADO
// ============================================

class LojaPokemon {
    constructor() {
        this.carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        this.produtos = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.atualizarCarrinhoUI();
        this.filtrarProdutos();
        this.animarElementos();
    }

    // 🎯 EVENTOS
    bindEvents() {
        // Botões adicionar ao carrinho
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-adicionar')) {
                e.preventDefault();
                const produto = e.target.dataset.produto;
                const preco = parseFloat(e.target.dataset.preco);
                this.adicionarAoCarrinho(produto, preco);
            }
        });

        // Botão comprar agora
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-comprar')) {
                e.preventDefault();
                const produto = e.target.dataset.produto;
                const preco = parseFloat(e.target.dataset.preco);
                this.comprarAgora(produto, preco);
            }
        });

        // Busca
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.buscarProdutos(e.target.value);
        });

        // Filtro preço
        document.getElementById('filter-price').addEventListener('change', (e) => {
            this.filtrarPorPreco(e.target.value);
        });

        // Limpar carrinho
        document.getElementById('carrinho').addEventListener('dblclick', () => {
            this.limparCarrinho();
        });
    }

    // 🛒 CARRINHO
    adicionarAoCarrinho(nome, preco) {
        // Verificar se já existe no carrinho
        const itemExistente = this.carrinho.find(item => item.nome === nome);
        
        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            this.carrinho.push({
                nome,
                preco,
                quantidade: 1,
                id: Date.now()
            });
        }

        this.salvarCarrinho();
        this.atualizarCarrinhoUI();
        this.mostrarNotificacao(`${nome} adicionado ao carrinho!`, 'success');
        this.animarBotaoAdicionado(event.target);
    }

    comprarAgora(nome, preco) {
        this.adicionarAoCarrinho(nome, preco);
        this.mostrarNotificacao(`🛒 ${nome} adicionado! Redirecionando...`, 'success');
        
        // Simular redirecionamento para checkout
        setTimeout(() => {
            this.mostrarModalCheckout();
        }, 800);
    }

    removerDoCarrinho(id) {
        this.carrinho = this.carrinho.filter(item => item.id !== id);
        this.salvarCarrinho();
        this.atualizarCarrinhoUI();
        this.mostrarNotificacao('Item removido do carrinho!', 'warning');
    }

    limparCarrinho() {
        if (confirm('Tem certeza que deseja limpar todo o carrinho?')) {
            this.carrinho = [];
            this.salvarCarrinho();
            this.atualizarCarrinhoUI();
            this.mostrarNotificacao('Carrinho limpo!', 'info');
        }
    }

    salvarCarrinho() {
        localStorage.setItem('carrinho', JSON.stringify(this.carrinho));
    }

    atualizarCarrinhoUI() {
        const count = document.getElementById('carrinho-count');
        const total = document.getElementById('carrinho-total');
        
        const totalItens = this.carrinho.reduce((sum, item) => sum + item.quantidade, 0);
        const totalPreco = this.carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

        count.textContent = totalItens;
        total.textContent = `R$ ${totalPreco.toFixed(2).replace('.', ',')}`;
        
        // Animação do carrinho
        const carrinhoEl = document.getElementById('carrinho');
        carrinhoEl.style.transform = 'scale(1.1)';
        setTimeout(() => {
            carrinhoEl.style.transform = 'scale(1)';
        }, 200);
    }

    // 🔍 BUSCA E FILTROS
    buscarProdutos(termo) {
        const produtos = document.querySelectorAll('.produto');
        produtos.forEach(produto => {
            const nome = produto.dataset.nome.toLowerCase();
            produto.style.display = nome.includes(termo.toLowerCase()) ? 'block' : 'none';
        });
    }

    filtrarPorPreco(faixa) {
        const produtos = document.querySelectorAll('.produto');
        
        produtos.forEach(produto => {
            const preco = parseFloat(produto.dataset.preco);
            
            if (faixa === '') {
                produto.style.display = 'block';
                return;
            }
            
            let [min, max] = faixa.split(/[-+]/);
            min = parseFloat(min) || 0;
            max = parseFloat(max) || Infinity;
            
            produto.style.display = (preco >= min && preco <= max) ? 'block' : 'none';
        });
    }

    // 💫 EFEITOS VISUAIS
    animarBotaoAdicionado(botao) {
        botao.style.transform = 'scale(0.95)';
        botao.innerHTML = '<span>Adicionado! ✅</span>';
        
        setTimeout(() => {
            botao.style.transform = 'scale(1)';
            botao.innerHTML = '<span>Adicionar ao Carrinho</span><svg class="icon-plus" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>';
        }, 800);
    }

    animarElementos() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        });

        document.querySelectorAll('.produto').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'all 0.6s ease';
            observer.observe(el);
        });
    }

    // 🔔 NOTIFICAÇÕES
    mostrarNotificacao(mensagem, tipo = 'info') {
        // Remover notificações anteriores
        const antigas = document.querySelectorAll('.notificacao');
        antigas.forEach(n => n.remove());

        const notificacao = document.createElement('div');
        notificacao.className = `notificacao notificacao--${tipo}`;
        notificacao.innerHTML = `
            <span>${mensagem}</span>
            <button onclick="this.parentElement.remove()" style="margin-left: 10px;">✕</button>
        `;
        
        document.body.appendChild(notificacao);
        
        // Animação
        setTimeout(() => notificacao.classList.add('show'), 100);
        
        // Auto remover
        setTimeout(() => {
            notificacao.classList.remove('show');
            setTimeout(() => notificacao.remove(), 300);
        }, 3000);
    }

    // 🛍️ MODAL CHECKOUT
    mostrarModalCheckout() {
        const totalItens = this.carrinho.reduce((sum, item) => sum + item.quantidade, 0);
        const totalPreco = this.carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

        const modal = document.createElement('div');
        modal.className = 'modal-checkout';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <h3>✅ Checkout</h3>
                    <div class="modal-itens">
                        <p><strong>${totalItens} item(ns)</strong></p>
                        <p><strong>Total: R$ ${totalPreco.toFixed(2).replace('.', ',')}</strong></p>
                    </div>
                    <div class="modal-actions">
                        <button class="btn-continuar">Continuar Compra</button>
                        <button class="btn-finalizar" onclick="loja.finalizarCompra()">Finalizar Compra</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    finalizarCompra() {
        this.mostrarNotificacao('🎉 Compra realizada com sucesso! Em breve enviaremos seu pedido!', 'success');
        this.limparCarrinho();
        document.querySelector('.modal-checkout')?.remove();
    }
}

// 🎨 CSS DINÂMICO PARA NOTIFICAÇÕES E MODAL
const style = document.createElement('style');
style.textContent = `
    .notificacao {
        position: fixed;
        top: 100px;
        right: 20px;
        background: #333;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        transform: translateX(400px);
        opacity: 0;
        z-index: 2000;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        transition: all 0.3s ease;
    }
    .notificacao.show { transform: translateX(0); opacity: 1; }
    .notificacao--success { background: linear-gradient(135deg, #4ecdc4, #44a08d); }
    .notificacao--warning { background: linear-gradient(135deg, #ffa726, #ff9800); }
    .notificacao--info { background: linear-gradient(135deg, #42a5f5, #2196f3); }

    .modal-checkout {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 3000;
    }
    .modal-content {
        background: white;
        padding: 2rem;
        border-radius: 20px;
        max-width: 400px;
        width: 90%;
        text-align: center;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .modal-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1.5rem;
    }
    .btn-continuar, .btn-finalizar {
        flex: 1;
        padding: 1rem;
        border: none;
        border-radius: 12px;
        font-weight: 700;
        cursor: pointer;
    }
    .btn-continuar { background: #666; color: white; }
    .btn-finalizar { background: linear-gradient(135deg, #ff6b6b, #ff8e8e); color: white; }
`;
document.head.appendChild(style);

// 🚀 INICIALIZAR APLICAÇÃO
const loja = new LojaPokemon();

// 🎯 FUNÇÕES GLOBAIS (para compatibilidade com HTML antigo)
function adicionarCarrinho(nome, preco) {
    loja.adicionarAoCarrinho(nome, preco);
}

function atualizarCarrinho() {
    loja.atualizarCarrinhoUI();
}

// 📱 SERVICE WORKER (PWA)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}