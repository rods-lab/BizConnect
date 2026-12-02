
/* =========================================================
   BIZCONNECT 2.0 — PREMIUM INTERACTIVE SYSTEM
   Navigation | Digital Sound | Animations | User Interface
   Created by Rodel Nieves
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. AUTOMATIC FOOTER YEAR
    // ==========================================

    const currentYear = new Date().getFullYear();

    document.querySelectorAll(
        "[data-current-year], #currentYear"
    ).forEach(element => {
        element.textContent = currentYear;
    });


    // ==========================================
    // 2. PREMIUM DIGITAL SOUND ENGINE
    // Digital whoosh + soft electronic click
    // ==========================================

    const SOUND_STORAGE_KEY = "bizconnectSoundEnabled";

    let soundEnabled = true;
    let audioContext = null;
    let noiseBuffer = null;

    // Load saved sound preference safely

    try {
        const savedPreference = localStorage.getItem(
            SOUND_STORAGE_KEY
        );

        if (savedPreference !== null) {
            soundEnabled = savedPreference !== "false";
        }

    } catch (error) {
        console.warn(
            "BizConnect could not load sound preference:",
            error
        );
    }


    // Save sound preference safely

    const saveSoundPreference = () => {

        try {

            localStorage.setItem(
                SOUND_STORAGE_KEY,
                String(soundEnabled)
            );

        } catch (error) {

            console.warn(
                "BizConnect could not save sound preference:",
                error
            );

        }

    };


    // Create audio context

    const getAudioContext = () => {

        if (audioContext) {
            return audioContext;
        }

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) {
            return null;
        }

        audioContext = new AudioContextClass();

        // Create short noise buffer for airy whoosh

        const bufferLength = Math.floor(
            audioContext.sampleRate * 0.16
        );

        noiseBuffer = audioContext.createBuffer(
            1,
            bufferLength,
            audioContext.sampleRate
        );

        const channel = noiseBuffer.getChannelData(0);

        for (let i = 0; i < bufferLength; i++) {
            channel[i] = Math.random() * 2 - 1;
        }

        return audioContext;

    };


    // Play premium digital sound

    const playClickSound = async (type = "button") => {

        if (!soundEnabled) return;

        try {

            const context = getAudioContext();

            if (!context) return;

            // Resume audio after user interaction

            if (context.state !== "running") {
                await context.resume();
            }

            if (!soundEnabled || context.state !== "running") {
                return;
            }

            const now = context.currentTime;

            const isLink = type === "link";

            const masterVolume = isLink ? 0.65 : 0.8;

            const master = context.createGain();

            master.gain.setValueAtTime(
                masterVolume,
                now
            );

            master.connect(context.destination);


            // --------------------------------------
            // A. AIRY DIGITAL WHOOSH
            // --------------------------------------

            const whoosh = context.createBufferSource();

            whoosh.buffer = noiseBuffer;

            const whooshFilter = context.createBiquadFilter();

            whooshFilter.type = "bandpass";

            whooshFilter.frequency.setValueAtTime(
                1800,
                now
            );

            whooshFilter.frequency.exponentialRampToValueAtTime(
                650,
                now + 0.13
            );

            whooshFilter.Q.value = 0.7;

            const whooshGain = context.createGain();

            whooshGain.gain.setValueAtTime(
                0.0001,
                now
            );

            whooshGain.gain.linearRampToValueAtTime(
                isLink ? 0.025 : 0.035,
                now + 0.025
            );

            whooshGain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + 0.14
            );

            whoosh.connect(whooshFilter);
            whooshFilter.connect(whooshGain);
            whooshGain.connect(master);

            whoosh.start(now);
            whoosh.stop(now + 0.15);


            // --------------------------------------
            // B. DIGITAL FREQUENCY SWEEP
            // --------------------------------------

            const sweep = context.createOscillator();

            sweep.type = "sine";

            sweep.frequency.setValueAtTime(
                isLink ? 1050 : 1250,
                now
            );

            sweep.frequency.exponentialRampToValueAtTime(
                isLink ? 520 : 430,
                now + 0.105
            );

            const sweepGain = context.createGain();

            sweepGain.gain.setValueAtTime(
                0.0001,
                now
            );

            sweepGain.gain.linearRampToValueAtTime(
                isLink ? 0.035 : 0.045,
                now + 0.012
            );

            sweepGain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + 0.12
            );

            sweep.connect(sweepGain);
            sweepGain.connect(master);

            sweep.start(now);
            sweep.stop(now + 0.13);


            // --------------------------------------
            // C. SOFT DIGITAL CLICK
            // --------------------------------------

            const click = context.createOscillator();

            click.type = "triangle";

            click.frequency.setValueAtTime(
                isLink ? 1650 : 1950,
                now + 0.025
            );

            click.frequency.exponentialRampToValueAtTime(
                850,
                now + 0.055
            );

            const clickGain = context.createGain();

            clickGain.gain.setValueAtTime(
                0.0001,
                now
            );

            clickGain.gain.setValueAtTime(
                isLink ? 0.045 : 0.06,
                now + 0.027
            );

            clickGain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + 0.075
            );

            click.connect(clickGain);
            clickGain.connect(master);

            click.start(now + 0.025);
            click.stop(now + 0.08);

        } catch (error) {

            console.warn(
                "BizConnect digital sound unavailable:",
                error
            );

        }

    };


    // ==========================================
    // 3. SOUND ON / OFF CONTROL
    // ==========================================

    const soundToggle = document.createElement("button");

    soundToggle.type = "button";
    soundToggle.className = "sound-toggle";
    soundToggle.id = "soundToggle";

    soundToggle.setAttribute(
        "aria-pressed",
        String(soundEnabled)
    );

    soundToggle.setAttribute(
        "aria-label",
        soundEnabled
            ? "Turn interface sounds off"
            : "Turn interface sounds on"
    );


    // Update sound button appearance

    const updateSoundToggle = () => {

        soundToggle.textContent = soundEnabled
            ? "♫ SOUND ON"
            : "♫ SOUND OFF";

        soundToggle.classList.toggle(
            "off",
            !soundEnabled
        );

        soundToggle.setAttribute(
            "aria-label",
            soundEnabled
                ? "Turn interface sounds off"
                : "Turn interface sounds on"
        );

        soundToggle.setAttribute(
            "aria-pressed",
            String(soundEnabled)
        );

    };

    updateSoundToggle();

    document.body.appendChild(soundToggle);


    // Handle sound toggle

    soundToggle.addEventListener("click", async () => {

        soundEnabled = !soundEnabled;

        saveSoundPreference();

        updateSoundToggle();

        // Play a sound only when turning sound ON

        if (soundEnabled) {
            await playClickSound("button");
        }

    });


    // ==========================================
    // 4. CLICK SOUND FOR INTERACTIVE ELEMENTS
    // ==========================================

    document.addEventListener("click", event => {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const interactiveElement = target.closest(
            "button, a, [role='button'], " +
            "input[type='submit'], input[type='button']"
        );

        if (!interactiveElement) return;

        if (interactiveElement.disabled) return;

        // Sound toggle handles its own sound

        if (interactiveElement === soundToggle) return;

        const isLink =
            interactiveElement.tagName === "A";

        playClickSound(
            isLink ? "link" : "button"
        );

    }, true);


    // ==========================================
    // 5. MOBILE NAVIGATION
    // Supports both navigation structures
    // ==========================================

    const menuToggle =
        document.getElementById("menuToggle") ||
        document.querySelector(".nav-toggle");

    const navLinks =
        document.getElementById("navLinks") ||
        document.querySelector(".main-nav");

    if (menuToggle && navLinks) {

        const closeMenu = () => {

            navLinks.classList.remove("open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        };


        menuToggle.addEventListener("click", event => {

            event.stopPropagation();

            const isOpen =
                navLinks.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
            );

        });


        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);

        });


        document.addEventListener("click", event => {

            const clickedInsideMenu =
                navLinks.contains(event.target);

            const clickedToggle =
                menuToggle.contains(event.target);

            if (!clickedInsideMenu && !clickedToggle) {
                closeMenu();
            }

        });


        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
            }

        });

    }


    // ==========================================
    // 6. SCROLL REVEAL ANIMATIONS
    // ==========================================

    const revealElements =
        document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("show");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("show");
        });

    }


    // ==========================================
    // 7. BACK TO TOP BUTTON
    // ==========================================

    const backToTop =
        document.getElementById("backToTop");

    if (backToTop) {

        const updateBackToTop = () => {

            if (window.scrollY > 400) {
                backToTop.classList.add("visible");
            } else {
                backToTop.classList.remove("visible");
            }

        };

        window.addEventListener(
            "scroll",
            updateBackToTop,
            { passive: true }
        );

        updateBackToTop();

        backToTop.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }


    // ==========================================
    // 8. PASSWORD VISIBILITY
    // ==========================================

    document.querySelectorAll(
        "[data-toggle-password]"
    ).forEach(button => {

        button.addEventListener("click", () => {

            const passwordField =
                button.closest(".password-field");

            const passwordInput =
                button.getAttribute("data-toggle-password")
                    ? document.getElementById(
                        button.getAttribute("data-toggle-password")
                    )
                    : passwordField?.querySelector("input");

            if (!passwordInput) return;

            const isPassword =
                passwordInput.type === "password";

            passwordInput.type =
                isPassword ? "text" : "password";

            button.textContent =
                isPassword ? "Hide" : "Show";

            button.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );

        });

    });


    // ==========================================
    // 9. COPY TO CLIPBOARD
    // ==========================================

    document.querySelectorAll("[data-copy]").forEach(button => {

        button.addEventListener("click", async () => {

            const textToCopy =
                button.getAttribute("data-copy");

            if (!textToCopy) return;

            try {

                await navigator.clipboard.writeText(textToCopy);

                const originalText = button.textContent;

                button.textContent = "Copied!";

                setTimeout(() => {
                    button.textContent = originalText;
                }, 1800);

            } catch (error) {

                alert(
                    "Copying is unavailable. Please copy the text manually."
                );

            }

        });

    });


    // ==========================================
    // 10. DEMONSTRATION LOGIN AND REGISTRATION
    // ==========================================

    const authForms = document.querySelectorAll(
        "#loginForm, #registerForm, [data-auth-form]"
    );

    authForms.forEach(form => {

        form.addEventListener("submit", event => {

            event.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const isRegistration =
                form.id === "registerForm";

            const message = document.getElementById(
                isRegistration
                    ? "registerMessage"
                    : "loginMessage"
            );

            if (message) {

                message.textContent = isRegistration
                    ? "Registration demonstration successful. Real account creation is not connected yet."
                    : "Login demonstration received. Real authentication is not connected yet.";

            } else {

                alert(
                    "This is a BizConnect demonstration. " +
                    "Real account authentication is not connected yet."
                );

            }

            console.log(
                isRegistration
                    ? "Registration demonstration submitted."
                    : "Login demonstration submitted."
            );

        });

    });


    // ==========================================
    // 11. FORGOT PASSWORD DEMONSTRATION
    // ==========================================

    const forgotPassword =
        document.getElementById("forgotPassword");

    if (forgotPassword) {

        forgotPassword.addEventListener("click", event => {

            event.preventDefault();

            alert(
                "Password recovery is a demonstration feature. " +
                "A real password recovery system is not connected."
            );

        });

    }


    document.querySelectorAll(
        "[data-forgot-password]"
    ).forEach(button => {

        button.addEventListener("click", event => {

            event.preventDefault();

            alert(
                "Password recovery is not connected yet."
            );

        });

    });


    // ==========================================
    // 12. ACTIVE NAVIGATION HIGHLIGHT
    // ==========================================

    const currentPage =
        window.location.pathname.split("/").pop() ||
        "index.html";

    document.querySelectorAll(
        ".nav-links a, .main-nav a"
    ).forEach(link => {

        const linkPage =
            link.getAttribute("href");

        if (linkPage === currentPage) {
            link.classList.add("active");
        }

    });


    // ==========================================
    // 13. IMAGE ERROR HANDLING
    // ==========================================

    document.querySelectorAll("img").forEach(image => {

        image.addEventListener("error", () => {
            image.classList.add("image-error");
        });

    });


    // ==========================================
    // 14. PAGE INITIALIZATION
    // ==========================================

    document.body.classList.add("page-ready");

    console.log(
        "BizConnect 2.0 — Premium digital interface initialized."
    );

});
