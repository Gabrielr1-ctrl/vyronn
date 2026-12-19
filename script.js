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
        const toast = document.querySelector(".toast");
        let itemCount = 0;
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

        document.querySelectorAll(".favorite").forEach((button) => {
            button.addEventListener("click", () => {
                const isFavorite = button.getAttribute("aria-pressed") === "true";
                button.setAttribute("aria-pressed", String(!isFavorite));
                showToast(isFavorite ? "Removido dos favoritos" : "Adicionado aos favoritos");
            });
        });

        document.querySelectorAll(".quick-add:not(.whatsapp-buy)").forEach((button) => {
            button.addEventListener("click", () => {
                itemCount += 1;
                bagCount.textContent = itemCount;
                showToast(`${button.dataset.name} adicionado à sacola`);
            });
        });

        document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
            event.preventDefault();
            document.querySelector("#form-message").textContent = "Pronto! Você está na lista Vyron.";
            event.currentTarget.reset();
        });

        function chamarWhats(produto, botao) {
            const tamanhoSelecionado = botao.closest(".product").querySelector('input[type="radio"]:checked');
            if (tamanhoSelecionado) {
                const numero = "5535992699883"; 
                const mensagem = `Olá, gostaria de comprar o produto: ${produto}, tamanho: ${tamanhoSelecionado.value}.`;
                const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
                window.open(url, "_blank");
            } else {
                alert("Por favor, selecione um tamanho antes de comprar.");
            }

            
        }
