document.addEventListener("DOMContentLoaded", () => {
    // Locate script element to read page configuration parameters
    const currentScript = document.querySelector('script[src*="header-footer.js"]');

    // Default to true unless explicitly set to "false"
    const showHeader = currentScript
        ? currentScript.getAttribute("data-header") !== "false"
        : true;

    const showFooter = currentScript
        ? currentScript.getAttribute("data-footer") !== "false"
        : true;

    // Setup the layout wrapper on the body
    document.body.classList.add("site-wrapper");

    // Inject the CSS stylesheet if it is not already present
    if (!document.querySelector('link[href*="style.css"]')) {
        const cssLink = document.createElement("link");
        cssLink.rel = "stylesheet";
        cssLink.href = "css/style.css";
        document.head.appendChild(cssLink);
    }

    // Inject the Header at the top of the body
    if (showHeader) {
        const headerHTML = `
        <header id="headerNav" class="nav-header">
            <a class="nav-brand" href="index.html">
                <img src="images/logo.png" alt="OS Tools Logo" class="nav-logo-img">
                <span class="nav-title">Operations Specialist Tools</span>
            </a>

            <nav class="nav-links" id="primary-navigation" aria-label="Primary navigation">
                <a href="index.html" class="nav-link">
                    <span class="nav-icon">🏠</span>
                    <span class="nav-text">Home</span>
                </a>

                <a href="timer.html" class="nav-link">
                    <span class="nav-icon">⏲️</span>
                    <span class="nav-text">Timer</span>
                </a>

                <a href="cord-plotter.html" class="nav-link">
                    <span class="nav-icon">🗺️</span>
                    <span class="nav-text">Map Tools</span>
                </a>

                <a href="resources.html" class="nav-link">
                    <span class="nav-icon">ℹ️</span>
                    <span class="nav-text">Resources</span>
                </a>
            </nav>
        </header>`;

        document.body.insertAdjacentHTML("afterbegin", headerHTML);
    }

    // Navigation menu functionality
    const navHeader = document.querySelector(".nav-header");

    if (navHeader) {
        const nav = navHeader.querySelector(".nav-links");

        if (nav) {
            if (!nav.id) {
                nav.id = "primary-navigation";
            }

            if (!nav.getAttribute("aria-label")) {
                nav.setAttribute("aria-label", "Primary navigation");
            }

            let toggle = navHeader.querySelector(".nav-toggle");

            if (!toggle) {
                toggle = document.createElement("button");
                toggle.className = "nav-toggle";
                toggle.type = "button";
                toggle.setAttribute("aria-controls", nav.id);
                toggle.setAttribute("aria-expanded", "false");
                toggle.setAttribute("aria-label", "Open navigation menu");
                toggle.innerHTML = `
                    <span class="nav-toggle-icon" aria-hidden="true"></span>
                `;

                nav.before(toggle);
            }

            const mobileQuery = window.matchMedia("(max-width: 900px)");

            const closeMenu = (restoreFocus = false) => {
                navHeader.classList.remove("nav-open");
                toggle.setAttribute("aria-expanded", "false");
                toggle.setAttribute("aria-label", "Open navigation menu");

                if (restoreFocus) {
                    toggle.focus();
                }
            };

            toggle.addEventListener("click", () => {
                const isOpening = toggle.getAttribute("aria-expanded") !== "true";

                navHeader.classList.toggle("nav-open", isOpening);
                toggle.setAttribute("aria-expanded", String(isOpening));
                toggle.setAttribute(
                    "aria-label",
                    isOpening ? "Close navigation menu" : "Open navigation menu"
                );
            });

            nav.addEventListener("click", (event) => {
                if (event.target.closest("a")) {
                    closeMenu();
                }
            });

            document.addEventListener("keydown", (event) => {
                if (
                    event.key === "Escape" &&
                    navHeader.classList.contains("nav-open")
                ) {
                    closeMenu(true);
                }
            });

            document.addEventListener("click", (event) => {
                if (
                    mobileQuery.matches &&
                    navHeader.classList.contains("nav-open") &&
                    !navHeader.contains(event.target)
                ) {
                    closeMenu();
                }
            });

            const resetOnBreakpointChange = () => closeMenu();

            if (mobileQuery.addEventListener) {
                mobileQuery.addEventListener("change", resetOnBreakpointChange);
            } else {
                mobileQuery.addListener(resetOnBreakpointChange);
            }

            const currentPage =
                location.pathname.split("/").pop() || "index.html";

            nav.querySelectorAll("a[href]").forEach((link) => {
                const linkPage = new URL(
                    link.href,
                    location.href
                ).pathname.split("/").pop();

                if (linkPage === currentPage) {
                    link.setAttribute("aria-current", "page");
                }
            });
        }
    }

    // Inject the Footer at the bottom of the body
    if (showFooter) {
        const footerHTML = `
        <footer class="main-footer">
            <span>
                <a
                    href="#"
                    id="secret-cat-link"
                    class="linkera tooltip"
                    data-tooltip="cat"
                    aria-label="Toggle cat Easter egg"
                >🐈</a>
                -
                <a
                    href="credits.html"
                    class="linkera tooltip"
                    data-tooltip="credits & updates"
                >❤️</a>
                -
                <a
                    href="https://zergwastaken.github.io/OWS/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="linkera tooltip"
                    data-tooltip="shenanigans"
                >👾</a>
            </span>

            <!-- <p>© 2026 Operations Specialist Tools. Licensed under the MIT License.</p> -->
        </footer>`;

        document.body.insertAdjacentHTML("beforeend", footerHTML);

        // Cat Easter egg
        const NEKO_STATE_KEY = "os-tools-neko-state";

        let neko = null;
        let nekoLoading = false;

        const secretCatLink = document.getElementById("secret-cat-link");

        // Default position if there is no saved cat location yet
        let lastPointerPosition = {
            x: Math.max(0, window.innerWidth - 80),
            y: Math.max(0, window.innerHeight - 80)
        };

        const getNekoState = () => {
            try {
                const savedState = localStorage.getItem(NEKO_STATE_KEY);

                if (!savedState) {
                    return null;
                }

                const nekoState = JSON.parse(savedState);

                if (!nekoState || nekoState.summoned !== true) {
                    return null;
                }

                return nekoState;
            } catch (error) {
                console.warn("Could not read saved cat state:", error);
                return null;
            }
        };

        const saveNekoState = () => {
            const currentState = getNekoState();

            if (!currentState) {
                return;
            }

            const nekoState = {
                summoned: true,
                x: Math.round(lastPointerPosition.x),
                y: Math.round(lastPointerPosition.y)
            };

            localStorage.setItem(NEKO_STATE_KEY, JSON.stringify(nekoState));
        };

        const clearNekoState = () => {
            localStorage.removeItem(NEKO_STATE_KEY);
        };

        const keepPositionOnScreen = (x, y) => {
            return {
                x: Math.max(0, Math.min(x, window.innerWidth - 32)),
                y: Math.max(0, Math.min(y, window.innerHeight - 32))
            };
        };

        const updateLastPointerPosition = (event) => {
            lastPointerPosition = keepPositionOnScreen(
                event.clientX,
                event.clientY
            );
        };

        // Track the cursor while the cat is active.
        // The final saved cursor location becomes the cat's next-page start point.
        document.addEventListener("pointermove", updateLastPointerPosition, {
            passive: true
        });

        document.addEventListener("pointerdown", updateLastPointerPosition, {
            passive: true
        });

        const loadNekoJS = () => {
            return new Promise((resolve, reject) => {
                // NekoJS is already loaded
                if (typeof window.createNeko === "function") {
                    resolve();
                    return;
                }

                // Wait for an already-injected script, if applicable
                const existingScript = document.getElementById("nekojs-script");

                if (existingScript) {
                    existingScript.addEventListener("load", resolve, {
                        once: true
                    });

                    existingScript.addEventListener(
                        "error",
                        () => reject(new Error("NekoJS failed to load.")),
                        { once: true }
                    );

                    return;
                }

                // Load NekoJS only when it is needed
                const nekoScript = document.createElement("script");
                nekoScript.id = "nekojs-script";
                nekoScript.src =
                    "https://louisabraham.github.io/nekojs/neko.js";

                nekoScript.onload = resolve;

                nekoScript.onerror = () => {
                    reject(new Error("NekoJS failed to load."));
                };

                document.head.appendChild(nekoScript);
            });
        };

        const summonCat = async () => {
            // Do not create a duplicate cat
            if (neko || nekoLoading) {
                return;
            }

            try {
                nekoLoading = true;

                if (secretCatLink) {
                    secretCatLink.dataset.tooltip = "summoning cat...";
                }

                const savedNekoState = getNekoState();

                if (savedNekoState) {
                    lastPointerPosition = keepPositionOnScreen(
                        savedNekoState.x,
                        savedNekoState.y
                    );
                }

                await loadNekoJS();

                neko = window.createNeko({
                    behaviorMode: 0,
                    allowBehaviorChange: true,
                    startX: lastPointerPosition.x,
                    startY: lastPointerPosition.y
                });

                neko.start();

                localStorage.setItem(
                    NEKO_STATE_KEY,
                    JSON.stringify({
                        summoned: true,
                        x: Math.round(lastPointerPosition.x),
                        y: Math.round(lastPointerPosition.y)
                    })
                );

                if (secretCatLink) {
                    secretCatLink.dataset.tooltip = "remove cat";
                }
            } catch (error) {
                console.error("Could not load the cat Easter egg:", error);

                if (secretCatLink) {
                    secretCatLink.dataset.tooltip = "cat unavailable";
                }
            } finally {
                nekoLoading = false;
            }
        };

        const unsummonCat = () => {
            if (neko) {
                neko.destroy();
                neko = null;
            }

            clearNekoState();

            if (secretCatLink) {
                secretCatLink.dataset.tooltip = "cat";
            }
        };

        secretCatLink.addEventListener("click", (event) => {
            event.preventDefault();

            if (neko) {
                unsummonCat();
            } else {
                summonCat();
            }
        });

        // Save the cat's most recent chase position before leaving this page.
        window.addEventListener("pagehide", () => {
            if (neko) {
                saveNekoState();
            }
        });

        // Restore the cat automatically if it was summoned on another page.
        const savedNekoState = getNekoState();

        if (savedNekoState) {
            lastPointerPosition = keepPositionOnScreen(
                savedNekoState.x,
                savedNekoState.y
            );

            summonCat();
        }
    }
});
