        const revealTargets = document.querySelectorAll(".hero-copy, .hero-image, .benefit, .section-heading, .filter, .product, .story-image, .story-copy, .newsletter > *, .footer > *");

        if ("IntersectionObserver" in window) {
            document.documentElement.classList.add("reveal-ready");

            revealTargets.forEach((target) => {
                const siblingIndex = Array.from(target.parentElement.children).indexOf(target);
                target.classList.add("reveal");
                target.style.setProperty("--reveal-delay", `${Math.min(siblingIndex * 75, 225)}ms`);
            });

            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

            revealTargets.forEach((target) => revealObserver.observe(target));
        }

        const filterButtons = document.querySelectorAll(".filter");
        const products = document.querySelectorAll(".product");
        const bagCount = document.querySelector(".bag-count");
        const openCartButton = document.querySelector("#open-cart");
        const cartDialog = document.querySelector("#cart-modal");
        const cartItemsList = document.querySelector("#cart-items");
        const cartTotal = document.querySelector("#cart-total");
        const checkoutButton = document.querySelector("#checkout-whatsapp");
        const toast = document.querySelector(".toast");
        const itens = [];
        let toastTimer;

        function showToast(message) {
            toast.textContent = message;
            toast.classList.add("visible");
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
        }

        function setFilter(category) {
            filterButtons.forEach((button) => {
                button.setAttribute("aria-pressed", String(button.dataset.filter === category));
            });
            products.forEach((product) => {
                const matches = category === "Todos"
                    || (category === "Novidades" ? product.dataset.new === "true" : product.dataset.category === category);
                product.hidden = !matches;
            });
        }

        filterButtons.forEach((button) => {
            button.addEventListener("click", () => setFilter(button.dataset.filter));
        });

        document.querySelectorAll("[data-category-link]").forEach((link) => {
            link.addEventListener("click", () => setFilter(link.dataset.categoryLink));
        });

        document.querySelectorAll(".add-to-bag, .quick-add:not(.whatsapp-buy)").forEach((button) => {
            button.addEventListener("click", () => adicionarItemNaSacola(button));
        });

        document.querySelectorAll(".whatsapp-buy").forEach((button) => {
            button.addEventListener("click", () => comprarItemDiretoNoWhatsApp(button));
        });

        openCartButton.addEventListener("click", () => {
            renderizarSacola();
            cartDialog.showModal();
        });

        document.querySelector("#close-cart").addEventListener("click", () => cartDialog.close());

        cartItemsList.addEventListener("click", (event) => {
            const removeButton = event.target.closest("[data-remove-item]");
            if (!removeButton) return;

            itens.splice(Number(removeButton.dataset.removeItem), 1);
            renderizarSacola();
        });

        checkoutButton.addEventListener("click", finalizarCompraWhatsApp);

        document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
            event.preventDefault();
            document.querySelector("#form-message").textContent = "Pronto! Você está na lista Vyron.";
            event.currentTarget.reset();
        });

        function adicionarItemNaSacola(button) {
            const product = button.closest(".product");
            const selectedSize = product.querySelector('input[type="radio"]:checked');

            if (!selectedSize) {
                showToast("Selecione um tamanho antes de adicionar à sacola.");
                return;
            }

            const priceText = product.querySelector(".price").textContent;
            const price = Number(priceText.replace(/[^\d,]/g, "").replace(",", "."));
            if (!Number.isFinite(price)) {
                showToast("Não foi possível identificar o preço deste produto.");
                return;
            }

            const productName = product.querySelector(".product-name").textContent.trim();
            const existingItem = itens.find((item) => item.produto === productName && item.tamanho === selectedSize.value);
            if (existingItem) {
                existingItem.quantidade += 1;
            } else {
                itens.push({
                    produto: productName,
                    tamanho: selectedSize.value,
                    preco: price,
                    quantidade: 1
                });
            }

            renderizarSacola();
            showToast(`${productName} adicionado à sacola`);
        }

        function comprarItemDiretoNoWhatsApp(button) {
            const product = button.closest(".product");
            const selectedSize = product.querySelector('input[type="radio"]:checked');

            if (!selectedSize) {
                showToast("Selecione um tamanho antes de comprar.");
                return;
            }

            const productName = product.querySelector(".product-name").textContent.trim();
            const price = product.querySelector(".price").textContent.trim();
            const mensagem = `Olá! Gostaria de comprar diretamente: ${productName}, tamanho ${selectedSize.value}, preço ${price}.`;
            const url = `https://wa.me/5535992699883?text=${encodeURIComponent(mensagem)}`;

            window.open(url, "_blank", "noopener,noreferrer");
        }

        function formatarMoeda(valor) {
            return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
        }

        function renderizarSacola() {
            cartItemsList.replaceChildren();

            if (itens.length === 0) {
                const emptyMessage = document.createElement("li");
                emptyMessage.className = "cart-empty";
                emptyMessage.textContent = "Sua sacola está vazia.";
                cartItemsList.append(emptyMessage);
            }

            itens.forEach((item, index) => {
                const listItem = document.createElement("li");
                listItem.className = "cart-item";

                const details = document.createElement("div");
                details.className = "cart-item-details";

                const name = document.createElement("strong");
                name.textContent = item.produto;

                const description = document.createElement("span");
                description.textContent = `Tamanho ${item.tamanho} · ${item.quantidade} × ${formatarMoeda(item.preco)}`;

                const subtotal = document.createElement("strong");
                subtotal.className = "cart-item-subtotal";
                subtotal.textContent = formatarMoeda(item.preco * item.quantidade);

                const removeButton = document.createElement("button");
                removeButton.className = "cart-remove";
                removeButton.type = "button";
                removeButton.dataset.removeItem = String(index);
                removeButton.setAttribute("aria-label", `Remover ${item.produto}, tamanho ${item.tamanho}`);
                removeButton.textContent = "Remover";

                details.append(name, description);
                listItem.append(details, subtotal, removeButton);
                cartItemsList.append(listItem);
            });

            const itemCount = itens.reduce((total, item) => total + item.quantidade, 0);
            const total = itens.reduce((sum, item) => sum + item.preco * item.quantidade, 0);
            bagCount.textContent = String(itemCount);
            cartTotal.textContent = formatarMoeda(total);
            checkoutButton.disabled = itemCount === 0;
        }

        function finalizarCompraWhatsApp() {
            if (itens.length === 0) return;

            const total = itens.reduce((sum, item) => sum + item.preco * item.quantidade, 0);
            const linhasDoPedido = itens.map((item) =>
                `- ${item.produto} | tamanho ${item.tamanho} | ${item.quantidade} × ${formatarMoeda(item.preco)} = ${formatarMoeda(item.preco * item.quantidade)}`
            );
            const mensagem = [
                "Olá! Gostaria de finalizar este pedido:",
                "",
                ...linhasDoPedido,
                "",
                `Total: ${formatarMoeda(total)}`
            ].join("\n");
            const url = `https://wa.me/5535992699883?text=${encodeURIComponent(mensagem)}`;

            window.open(url, "_blank", "noopener,noreferrer");
        }
