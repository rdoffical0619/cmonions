/* ═══════════════════════════════════════════════════════
   CM Onions — Premium Scroll-Triggered Website
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // Active WhatsApp Business number (country code + number, digits only)
    const WHATSAPP_NUMBER = '919942629206';

    // ══════════════════════════════════════════════
    // 1. SPLIT TEXT UTILITY
    // ══════════════════════════════════════════════
    function splitText(selector) {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el) => {
            const html = el.innerHTML;
            el.innerHTML = '';
            const parts = html.split(/(<br\s*\/?>)/i);

            parts.forEach((part) => {
                if (/<br\s*\/?>/i.test(part)) {
                    el.appendChild(document.createElement('br'));
                } else {
                    const temp = document.createElement('div');
                    temp.innerHTML = part;
                    const decoded = temp.textContent || temp.innerText || part;
                    const words = decoded.split(/(\s+)/);
                    words.forEach((word) => {
                        if (word.trim() === '') {
                            el.appendChild(document.createTextNode(word));
                        } else {
                            const outer = document.createElement('span');
                            outer.style.display = 'inline-block';
                            outer.style.overflow = 'hidden';
                            outer.style.verticalAlign = 'top';

                            const inner = document.createElement('span');
                            inner.textContent = word;
                            inner.style.display = 'inline-block';
                            inner.style.willChange = 'transform';
                            inner.classList.add('word-inner');

                            outer.appendChild(inner);
                            el.appendChild(outer);
                        }
                    });
                }
            });
        });
    }

    // ══════════════════════════════════════════════
    // 2. ACCESSIBLE CONTACT FORM VALIDATION
    // ══════════════════════════════════════════════
    function initContactForm() {
        const form = document.getElementById('waContactForm');
        if (!form) return;

        const nameInput = document.getElementById('waName');
        const phoneInput = document.getElementById('waPhone');
        const addressInput = document.getElementById('waAddress');
        const descInput = document.getElementById('waDesc');
        const statusEl = document.getElementById('waFormStatus');

        const fields = [
            {
                input: nameInput,
                errorEl: document.getElementById('waNameError'),
                validate: (val) => val.trim().length >= 2 ? '' : 'Please enter your name.'
            },
            {
                input: phoneInput,
                errorEl: document.getElementById('waPhoneError'),
                validate: (val) => val.replace(/[^\d+]/g, '').length >= 7 ? '' : 'Please enter a valid phone or WhatsApp number.'
            },
            {
                input: descInput,
                errorEl: document.getElementById('waDescError'),
                validate: (val) => val.trim().length >= 5 ? '' : 'Please describe your grade or quantity requirements.'
            }
        ];

        function validateField(field) {
            const message = field.validate(field.input.value);
            if (message) {
                field.input.setAttribute('aria-invalid', 'true');
                field.errorEl.textContent = message;
                return false;
            }
            field.input.removeAttribute('aria-invalid');
            field.errorEl.textContent = '';
            return true;
        }

        // Validate on blur after interaction; clear error immediately while typing
        fields.forEach((field) => {
            field.input.addEventListener('blur', () => {
                if (field.input.value.trim() !== '' || field.input.getAttribute('aria-invalid') === 'true') {
                    validateField(field);
                }
            });
            field.input.addEventListener('input', () => {
                if (field.input.getAttribute('aria-invalid') === 'true') {
                    validateField(field);
                }
                statusEl.textContent = '';
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            let firstInvalid = null;
            fields.forEach((field) => {
                const valid = validateField(field);
                if (!valid && !firstInvalid) {
                    firstInvalid = field.input;
                }
            });

            if (firstInvalid) {
                statusEl.textContent = 'Please complete the highlighted fields before sending.';
                firstInvalid.focus();
                return;
            }

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim() || 'Not provided';
            const desc = descInput.value.trim();

            const message = [
                'Hi CM Onions,',
                '',
                `*Name:* ${name}`,
                `*Phone:* ${phone}`,
                `*Address:* ${address}`,
                `*Requirements:* ${desc}`
            ].join('\n');

            const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            statusEl.textContent = 'Opening WhatsApp with your inquiry details...';
            window.open(waUrl, '_blank', 'noopener,noreferrer');
        });
    }

    // ══════════════════════════════════════════════
    // 3. MAIN INITIALIZATION
    // ══════════════════════════════════════════════
    document.addEventListener('DOMContentLoaded', () => {
        initContactForm();

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const loader = document.getElementById('loader');

        if (prefersReducedMotion || typeof gsap === 'undefined') {
            if (loader) loader.style.display = 'none';
            document.querySelectorAll('.reveal-text, .reveal-img').forEach((el) => {
                el.style.visibility = 'visible';
            });
            return;
        }

        // ── Lenis smooth scroll ──
        let lenis = null;
        if (typeof Lenis !== 'undefined') {
            lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                direction: 'vertical',
                gestureDirection: 'vertical',
                smooth: true,
                touchMultiplier: 2,
            });
            gsap.registerPlugin(ScrollTrigger);
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        } else {
            gsap.registerPlugin(ScrollTrigger);
        }

        // Smooth nav anchor links
        document.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    if (lenis) {
                        lenis.scrollTo(href, { offset: -80 });
                    } else {
                        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });

        // ── Split titles ──
        splitText('.huge-text, .title-large');

        // ── Initial hero states ──
        gsap.set('.hero-title .word-inner', { y: '110%' });
        gsap.set(['.hero-content .premium-badge', '.hero-since', '.hero-tagline'], { autoAlpha: 0, y: 20 });
        gsap.set('.scroll-indicator', { autoAlpha: 0, y: 10 });
        gsap.set('.hero-logo-center', { opacity: 0, scale: 0.6 });

        // ── Loader Timeline ──
        const loaderSpans = document.querySelectorAll('.loader-text span');
        const loaderSub = document.querySelector('.loader-sub');

        const masterTL = gsap.timeline();
        masterTL
            .to(loaderSpans, {
                y: 0,
                duration: 0.75,
                stagger: 0.1,
                ease: 'power4.out',
            })
            .to(loaderSub, {
                opacity: 1,
                duration: 0.5,
                ease: 'power2.out',
            }, '-=0.25')
            .to(loader, {
                yPercent: -100,
                duration: 1.1,
                delay: 0.55,
                ease: 'expo.inOut',
                onComplete: () => {
                    if (loader) loader.style.display = 'none';
                },
            })
            .to('.hero-content .premium-badge', {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                ease: 'power3.out',
            }, '-=0.5')
            .to('.hero-title .word-inner', {
                y: '0%',
                duration: 1,
                stagger: 0.07,
                ease: 'power4.out',
            }, '-=0.45')
            .to('.hero-since', {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                ease: 'power3.out',
            }, '-=0.6')
            .to('.hero-tagline', {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                ease: 'power3.out',
            }, '-=0.55')
            .to('.scroll-indicator', {
                autoAlpha: 1,
                y: 0,
                duration: 0.6,
                ease: 'power3.out',
            }, '-=0.45');

        // ── Hero Scroll — Text Out -> Logo In ──
        gsap.timeline({
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top top',
                end: '+=650',
                scrub: 1.5,
            }
        })
        .to('.hero-content', {
            opacity: 0,
            y: -60,
            ease: 'power2.in',
            duration: 0.45,
        }, 0)
        .to('.scroll-indicator', {
            opacity: 0,
            duration: 0.2,
        }, 0)
        .fromTo('.hero-logo-center',
            { opacity: 0, scale: 0.6 },
            { opacity: 1, scale: 1, ease: 'power3.out', duration: 0.55 },
            0.3
        );

        // ── Section Reveal Animations ──
        document.querySelectorAll('.reveal-text').forEach((el) => {
            if (el.classList.contains('title-large') || el.classList.contains('huge-text')) {
                const inners = el.querySelectorAll('.word-inner');
                if (inners.length > 0) {
                    gsap.fromTo(inners,
                        { y: '110%', rotationZ: 5 },
                        {
                            y: '0%',
                            rotationZ: 0,
                            duration: 1.2,
                            stagger: 0.05,
                            ease: 'power4.out',
                            scrollTrigger: { trigger: el, start: 'top 85%' },
                        }
                    );
                }
                gsap.set(el, { autoAlpha: 1 });
            } else {
                gsap.fromTo(el,
                    { y: 40, autoAlpha: 0 },
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 1,
                        ease: 'power3.out',
                        scrollTrigger: { trigger: el, start: 'top 85%' },
                    }
                );
            }
        });

        // ── Image Parallax + Clip-Path Reveal ──
        document.querySelectorAll('.reveal-img').forEach((container) => {
            gsap.set(container, { autoAlpha: 1 });
            const img = container.querySelector('img');

            gsap.fromTo(container,
                { clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' },
                {
                    clipPath: 'polygon(0 0%, 100% 0%, 100% 100%, 0 100%)',
                    duration: 1.5,
                    ease: 'power4.inOut',
                    scrollTrigger: { trigger: container, start: 'top 80%' },
                }
            );

            if (img && img.classList.contains('parallax-inner')) {
                gsap.fromTo(img,
                    { yPercent: -10 },
                    {
                        yPercent: 10,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: container,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: true,
                        },
                    }
                );
            }
        });

        // ── Album Gallery — Scatter & Snap ──
        document.querySelectorAll('.album-card').forEach((card) => {
            const rotateDeg = parseFloat(card.dataset.rotate) || 0;
            const xOffset = rotateDeg * 4;
            const yOffset = 60 + Math.abs(rotateDeg) * 3;

            gsap.set(card, {
                rotate: rotateDeg * 2.5,
                x: xOffset * 2,
                y: yOffset,
                opacity: 0,
                scale: 0.88,
            });

            gsap.to(card, {
                rotate: rotateDeg,
                x: 0,
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 1.4,
                ease: 'power4.out',
                scrollTrigger: {
                    trigger: card,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                },
            });

            card.addEventListener('mouseenter', () => {
                gsap.to(card, { y: -10, scale: 1.03, rotate: 0, duration: 0.4, ease: 'power2.out' });
            });
            card.addEventListener('mouseleave', () => {
                gsap.to(card, { y: 0, scale: 1, rotate: rotateDeg, duration: 0.5, ease: 'power2.inOut' });
            });
        });

        // ── Handwriting Reveal Animation ──
        const hwWords = document.querySelectorAll('.hw-word');
        if (hwWords.length > 0) {
            const hwTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: '#philosophy-section',
                    start: 'top 65%',
                    toggleActions: 'play none none none',
                },
            });

            hwWords.forEach((word, i) => {
                hwTimeline.to(word, {
                    opacity: 1,
                    y: 0,
                    clipPath: 'inset(0 0% 0 0)',
                    duration: 0.5,
                    ease: 'power2.out',
                }, i * 0.12);
            });
        }
    });
})();
