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
        const productModal = document.querySelector("#product-modal");
        const closeProductModalButton = document.querySelector("#close-product-modal");
        const productModalName = document.querySelector("#product-modal-name");
        const productModalCategory = document.querySelector("#product-modal-category");
        const productModalDescription = document.querySelector("#product-modal-description");
        const productModalPrice = document.querySelector("#product-modal-price");
        const productModalSizes = document.querySelector("#product-modal-sizes");
        const productModalCarouselInner = document.querySelector("#product-modal-carousel-inner");
        const productModalCarouselIndicators = document.querySelector("#product-modal-carousel-indicators");
        const productModalBuy = document.querySelector("#product-modal-buy");
        const productModalBag = document.querySelector("#product-modal-bag");
        let activeModalProduct = null;
        const itens = [];
        let toastTimer;

        function showToast(message, type = "success") {
            toast.textContent = message;
            toast.classList.remove("success", "error");
            toast.classList.add(type);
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

        products.forEach((product) => {
            product.setAttribute("tabindex", "0");
            product.setAttribute("role", "button");
            product.setAttribute("aria-label", `Ver detalhes de ${product.querySelector(".product-name").textContent.trim()}`);

            product.addEventListener("click", (event) => {
                if (event.target.closest("button, fieldset, a")) return;
                abrirModalDoProduto(product);
            });

            product.addEventListener("keydown", (event) => {
                if (event.target !== product) return;
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    abrirModalDoProduto(product);
                }
            });
        });

        closeProductModalButton.addEventListener("click", () => productModal.close());

        productModal.addEventListener("click", (event) => {
            if (event.target === productModal) productModal.close();
        });

        productModalBuy.addEventListener("click", () => comprarProdutoDoModal());
        productModalBag.addEventListener("click", () => adicionarProdutoDoModalNaSacola());

        document.querySelectorAll(".add-to-bag, .whatsapp-buy").forEach((button) => {
            button.addEventListener("click", (event) => {
                event.stopPropagation();
                abrirModalDoProduto(button.closest(".product"));
            });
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

        function criarUrlDoSlide(imageUrl, crop) {
            const url = new URL(imageUrl);
            url.searchParams.set("w", "900");
            url.searchParams.set("h", "1100");
            url.searchParams.set("q", "85");
            url.searchParams.set("crop", crop);
            return url.toString();
        }

        function abrirModalDoProduto(product) {
            activeModalProduct = product;
            const name = product.querySelector(".product-name").textContent.trim();
            const description = product.querySelector(".product-detail").textContent.trim();
            const price = product.querySelector(".price").textContent.trim();
            const image = product.querySelector(".product-image img");

            productModalName.textContent = name;
            productModalCategory.textContent = product.dataset.category;
            productModalDescription.textContent = description;
            productModalPrice.textContent = price;

            const sizes = ["P", "M", "G"];
            const modalName = `modal-tamanho-${name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")}`;

            productModalSizes.replaceChildren();
            const legend = document.createElement("legend");
            legend.textContent = "Escolha um tamanho";
            productModalSizes.append(legend);

            sizes.forEach((size, index) => {
                const id = `${modalName}-${size.toLowerCase()}`;
                const input = document.createElement("input");
                input.type = "radio";
                input.id = id;
                input.name = modalName;
                input.value = size;

                const label = document.createElement("label");
                label.htmlFor = id;
                label.textContent = size;
                productModalSizes.append(input, label);
            });

            const gallery = product.dataset.gallery
                ? product.dataset.gallery.split("|").map((src) => src.trim()).filter(Boolean)
                : [];
            const slides = gallery.length > 0
                ? gallery.map((src, index) => ({
                    src,
                    alt: index === 0 ? image.alt : `${name}, imagem ${index + 1}`
                }))
                : [
                    { src: image.src, alt: image.alt },
                    { src: image.src, alt: `${name} em detalhe` },
                    { src: image.src, alt: `${name} em perspectiva` }
                ];

            productModalCarouselInner.replaceChildren();
            productModalCarouselIndicators.replaceChildren();

            slides.forEach((slide, index) => {
                const item = document.createElement("div");
                item.className = `carousel-item${index === 0 ? " active" : ""}`;
                const slideImage = document.createElement("img");
                slideImage.className = "d-block w-100";
                slideImage.src = slide.src;
                slideImage.alt = slide.alt;
                item.append(slideImage);
                productModalCarouselInner.append(item);

                const indicator = document.createElement("button");
                indicator.type = "button";
                indicator.dataset.bsTarget = "#carouselProductModal";
                indicator.dataset.bsSlideTo = String(index);
                indicator.setAttribute("aria-label", `Slide ${index + 1}`);
                if (index === 0) {
                    indicator.className = "active";
                    indicator.setAttribute("aria-current", "true");
                }
                productModalCarouselIndicators.append(indicator);
            });

            if (window.bootstrap) {
                bootstrap.Carousel.getOrCreateInstance(document.querySelector("#carouselProductModal")).to(0);
            }

            productModal.showModal();
        }

        function obterTamanhoDoModal() {
            return productModalSizes.querySelector('input[type="radio"]:checked');
        }

        function comprarProdutoDoModal() {
            if (!activeModalProduct) return;
            const selectedSize = obterTamanhoDoModal();
            if (!selectedSize) {
                showToast("Selecione um tamanho antes de comprar.");
                return;
            }

            const name = productModalName.textContent.trim();
            const price = productModalPrice.textContent.trim();
            const mensagem = `Olá! Gostaria de comprar diretamente: ${name}, tamanho ${selectedSize.value}, preço ${price}.`;
            const url = `https://wa.me/5535992699883?text=${encodeURIComponent(mensagem)}`;
            window.open(url, "_blank", "noopener,noreferrer");
        }

        function adicionarProdutoDoModalNaSacola() {
            if (!activeModalProduct) return;
            const selectedSize = obterTamanhoDoModal();
            if (!selectedSize) {
                showToast("Item não adicionado: selecione um tamanho.", "error");
                return;
            }

            const name = productModalName.textContent.trim();
            const priceText = productModalPrice.textContent;
            const price = Number(priceText.replace(/[^\d,]/g, "").replace(",", "."));
            const existingItem = itens.find((item) => item.produto === name && item.tamanho === selectedSize.value);

            if (existingItem) {
                showToast(`Item não adicionado: ${name}, tamanho ${selectedSize.value}, já está na sacola.`, "error");
                return;
            }

            itens.push({ produto: name, tamanho: selectedSize.value, preco: price, quantidade: 1 });
            renderizarSacola();
            showToast(`${name} foi adicionado à sacola.`, "success");
        }

        document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
            event.preventDefault();
            document.querySelector("#form-message").textContent = "Pronto! Você está na lista Vyron.";
            event.currentTarget.reset();
        });

        function adicionarItemNaSacola(button) {
            const product = button.closest(".product");
            const selectedSize = product.querySelector('input[type="radio"]:checked');

            if (!selectedSize) {
                showToast("Item não adicionado: selecione um tamanho.", "error");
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
                showToast(`Item não adicionado: ${productName}, tamanho ${selectedSize.value}, já está na sacola.`, "error");
                return;
            }

            itens.push({
                produto: productName,
                tamanho: selectedSize.value,
                preco: price,
                quantidade: 1
            });

            renderizarSacola();
            showToast(`${productName} foi adicionado à sacola.`, "success");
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
