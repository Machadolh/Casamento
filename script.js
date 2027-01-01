// Script Interativo - Casamento Carolina & Luiz (24 de Junho de 2028)
// Capela de Santa Marta e Santo Amaro (Loureira) & Quinta da Ramila (Fátima)

// Paleta oficial de confetes: Deep Teal, Medium Teal, Gold, Warm Sand, Cream
const WEDDING_COLORS = ['#1A4D5B', '#046C78', '#D4AF37', '#D1B394', '#E9DECB'];

// Variáveis globais do mapa Leaflet
let weddingMap = null;
let streetLayer = null;
let satelliteLayer = null;
let churchMarker = null;
let quintaMarker = null;
let mapBounds = null;
let pendingWeddingLanguage = null;

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar Ícones Lucide
    if (window.lucide) {
        lucide.createIcons();
    }

    // Inicializar Contagem Regressiva
    initCountdown();

    // Inicializar Menu Mobile
    initMobileMenu();

    // Inicializar Mapa Interativo com os 2 Pins
    initWeddingMap();

    // Inicializar RSVP
    initRSVP();

    // Inicializar Mural de Recados
    initGuestbook();

    // Inicializar Controle de Música
    initMusicControl();

    // Inicializar botão para voltar ao topo
    initBackToTop();

    // Inicializar seletor de idioma
    initLanguageSwitcher();
});

window.applyWeddingLanguage = function () {
    if (!pendingWeddingLanguage) return false;

    const languageSelector = document.querySelector('#google_translate_element .goog-te-combo');
    if (!languageSelector) return false;

    languageSelector.value = pendingWeddingLanguage === 'pt' ? '' : pendingWeddingLanguage;
    languageSelector.dispatchEvent(new Event('change'));
    pendingWeddingLanguage = null;
    const status = document.getElementById('languageStatus');
    if (status) status.textContent = '';
    return true;
};

function initLanguageSwitcher() {
    const switcher = document.getElementById('languageSwitcher');
    const trigger = document.getElementById('languageMenuBtn');
    const menu = document.getElementById('languageMenu');
    const languageLabels = document.querySelectorAll('#currentLanguageLabel');
    const languageOptions = document.querySelectorAll('[data-language]');
    const statuses = document.querySelectorAll('#languageStatus, #mobileLanguageStatus');
    const savedLanguage = document.cookie.split('; ').find(cookie => cookie.startsWith('weddingLanguage='))?.split('=')[1];
    const currentLanguage = savedLanguage === 'en' ? 'en' : 'pt';

    const setLanguage = language => {
        languageLabels.forEach(label => {
            label.textContent = language === 'en' ? 'EN' : 'PT';
        });
        languageOptions.forEach(option => {
            option.setAttribute('aria-pressed', String(option.getAttribute('data-language') === language));
        });
        document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
        document.cookie = `weddingLanguage=${language}; max-age=31536000; path=/; SameSite=Lax`;
        pendingWeddingLanguage = language;
        const statusMessage = window.applyWeddingLanguage()
            ? ''
            : 'A tradução está carregando. Aguarde um momento.';
        statuses.forEach(status => {
            status.textContent = statusMessage;
        });
    };

    if (currentLanguage === 'en') {
        document.documentElement.lang = 'en';
        pendingWeddingLanguage = 'en';
        window.applyWeddingLanguage();
    }

    languageOptions.forEach(option => {
        option.setAttribute('aria-pressed', String(option.getAttribute('data-language') === currentLanguage));
        option.addEventListener('click', () => {
            const language = option.getAttribute('data-language');
            if (language === 'pt' || language === 'en') {
                setLanguage(language);
            }
        });
    });

    if (!switcher || !trigger || !menu) return;

    const closeMenu = () => {
        menu.classList.add('hidden');
        trigger.setAttribute('aria-expanded', 'false');
    };

    trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        menu.classList.toggle('hidden', isExpanded);
        trigger.setAttribute('aria-expanded', String(!isExpanded));
    });

    menu.addEventListener('click', event => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const option = target.closest('[data-language]');
        if (!option) return;
        closeMenu();
    });

    document.addEventListener('click', event => {
        if (event.target instanceof Node && !switcher.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
            closeMenu();
            trigger.focus();
        }
    });

    window.addEventListener('googletranslateerror', () => {
        statuses.forEach(status => {
            status.textContent = 'O serviço de tradução não está disponível no momento.';
        });
    });
}

function initBackToTop() {
    const button = document.getElementById('backToTopBtn');
    if (!button) return;

    const updateVisibility = () => {
        const isVisible = window.scrollY > 400;
        button.classList.toggle('opacity-0', !isVisible);
        button.classList.toggle('translate-y-3', !isVisible);
        button.classList.toggle('pointer-events-none', !isVisible);
        button.classList.toggle('opacity-100', isVisible);
        button.classList.toggle('translate-y-0', isVisible);
        button.setAttribute('aria-hidden', String(!isVisible));
        button.tabIndex = isVisible ? 0 : -1;
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    button.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    });
    updateVisibility();
}

/* ========================================================
   1. MAPA INTERATIVO FUNCIONAL (LEAFLET)
======================================================== */
function initWeddingMap() {
    const mapContainer = document.getElementById('weddingMap');
    if (!mapContainer || typeof L === 'undefined') return;

    // Coordenadas exatas
    const coordsChurch = [39.659628, -8.688999]; // Capela de Santa Marta e Santo Amaro (Loureira)
    const coordsQuinta = [39.606478, -8.627446]; // Quinta da Ramila (Fátima)

    // Inicializar o mapa centrado entre os dois pontos
    weddingMap = L.map('weddingMap', {
        zoomControl: true,
        scrollWheelZoom: false,
    });

    // Camada Base Oficial OpenStreetMap (OSM)
    streetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
    }).addTo(weddingMap);

    // Camada de Satélite (Esri World Imagery)
    satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19
    });

    // Ícone Personalizado: 1. Capela (Teal Escuro e Dourado)
    const churchIcon = L.divIcon({
        className: 'custom-map-pin pin-church',
        html: `
            <div class="pin-bubble">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gold">
                    <path d="M18 22V7l-6-4-6 4v15"></path>
                    <path d="M12 2v5"></path>
                    <path d="M10 4h4"></path>
                    <path d="M10 22v-6a2 2 0 0 1 4 0v6"></path>
                </svg>
                <span>Capela (Loureira)</span>
            </div>
            <div class="pin-arrow"></div>
            <div class="pin-pulse"></div>
        `,
        iconSize: [160, 42],
        iconAnchor: [80, 42]
    });

    // Ícone Personalizado: 2. Quinta da Ramila (Ouro e Teal)
    const quintaIcon = L.divIcon({
        className: 'custom-map-pin pin-quinta',
        html: `
            <div class="pin-bubble">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M8 22h8"></path>
                    <path d="M12 11v11"></path>
                    <path d="m19 3-4 8H9L5 3z"></path>
                </svg>
                <span>Quinta da Ramila</span>
            </div>
            <div class="pin-arrow"></div>
            <div class="pin-pulse"></div>
        `,
        iconSize: [160, 42],
        iconAnchor: [80, 42]
    });

    // Popup Capela
    const churchPopupContent = `
        <div style="font-family:'Montserrat',sans-serif; min-width:210px; padding:4px;">
            <img src="assets/igreja_capela.jpg" alt="Capela de Santa Marta" style="width:100%; height:90px; object-fit:cover; border-radius:10px; margin-bottom:8px; border:1px solid rgba(212,175,55,0.3);">
            <div style="font-size:10px; font-weight:700; color:#046C78; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px;">
                11:00 • Cerimônia Religiosa
            </div>
            <h4 style="font-family:'Cormorant Garamond',serif; font-size:19px; font-weight:700; color:#1A4D5B; margin:0 0 4px; line-height:1.2;">
                Capela de Santa Marta e Santo Amaro
            </h4>
            <p style="font-size:11px; color:#555; margin:0 0 10px; line-height:1.4;">
                Largo da Capela, 2495-135 Loureira, Portugal
            </p>
            <a href="https://maps.google.com/?q=Capela+de+Santa+Marta+e+Santo+Amaro,+Largo+da+Capela,+2495-135+Loureira" 
               target="_blank" 
               style="display:block; text-align:center; background:#1A4D5B; color:#ffffff; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; padding:7px 12px; border-radius:8px; text-decoration:none;">
                Como Chegar à Capela (GPS)
            </a>
        </div>
    `;

    // Popup Quinta
    const quintaPopupContent = `
        <div style="font-family:'Montserrat',sans-serif; min-width:220px; padding:4px;">
            <img src="assets/quinta_ramila.jpg" alt="Quinta da Ramila" style="width:100%; height:90px; object-fit:cover; border-radius:10px; margin-bottom:8px; border:1px solid rgba(212,175,55,0.3);">
            <div style="font-size:10px; font-weight:700; color:#D4AF37; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px;">
                14:00 • Recepção & Copo d'Água
            </div>
            <h4 style="font-family:'Cormorant Garamond',serif; font-size:19px; font-weight:700; color:#1A4D5B; margin:0 0 4px; line-height:1.2;">
                Quinta da Ramila
            </h4>
            <p style="font-size:11px; color:#555; margin:0 0 6px; line-height:1.4;">
                Estrada N.ª Sr.ª da Ortiga 65, 2495-657 Fátima
            </p>
            <a href="https://www.quintadaramila.com" target="_blank" style="font-size:10px; color:#046C78; font-weight:600; display:block; margin-bottom:10px; text-decoration:underline;">
                www.quintadaramila.com
            </a>
            <a href="https://maps.google.com/?q=Quinta+da+Ramila,+Estrada+Nossa+Senhora+da+Ortiga+65,+2495-657+Fatima" 
               target="_blank" 
               style="display:block; text-align:center; background:#D4AF37; color:#1A4D5B; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; padding:7px 12px; border-radius:8px; text-decoration:none;">
                Como Chegar à Quinta (GPS)
            </a>
        </div>
    `;

    // Adicionar Marcadores
    churchMarker = L.marker(coordsChurch, { icon: churchIcon }).addTo(weddingMap).bindPopup(churchPopupContent);
    quintaMarker = L.marker(coordsQuinta, { icon: quintaIcon }).addTo(weddingMap).bindPopup(quintaPopupContent);

    // Linha Tracejada do Trajeto entre os dois pontos
    const routeCoords = [coordsChurch, coordsQuinta];
    L.polyline(routeCoords, {
        color: '#046C78',
        weight: 3.5,
        opacity: 0.8,
        dashArray: '8, 8'
    }).addTo(weddingMap);

    // Enquadrar os dois marcadores com margem suave
    mapBounds = L.latLngBounds([coordsChurch, coordsQuinta]);
    weddingMap.fitBounds(mapBounds, { padding: [60, 60] });

    // Habilitar scroll zoom apenas quando o usuário clicar no mapa
    weddingMap.on('click', () => {
        weddingMap.scrollWheelZoom.enable();
    });
}

// Alternar entre camada Normal (Ruas) e Satélite
function switchMapLayer(layerName) {
    if (!weddingMap || !streetLayer || !satelliteLayer) return;

    const btnStreets = document.getElementById('btnMapStreets');
    const btnSatellite = document.getElementById('btnMapSatellite');

    if (layerName === 'satellite') {
        weddingMap.removeLayer(streetLayer);
        weddingMap.addLayer(satelliteLayer);

        btnSatellite.className = 'px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition bg-white text-teal-dark shadow-sm';
        btnStreets.className = 'px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition text-teal-dark/70 hover:text-teal-dark';
    } else {
        weddingMap.removeLayer(satelliteLayer);
        weddingMap.addLayer(streetLayer);

        btnStreets.className = 'px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition bg-white text-teal-dark shadow-sm';
        btnSatellite.className = 'px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition text-teal-dark/70 hover:text-teal-dark';
    }
}

// Focar na Igreja ou na Quinta
function focusMapLocation(type) {
    if (!weddingMap) return;
    if (type === 'church' && churchMarker) {
        weddingMap.setView(churchMarker.getLatLng(), 15, { animate: true });
        churchMarker.openPopup();
    } else if (type === 'quinta' && quintaMarker) {
        weddingMap.setView(quintaMarker.getLatLng(), 15, { animate: true });
        quintaMarker.openPopup();
    }
}

// Redefinir visualização para mostrar os dois pontos
function resetMapView() {
    if (weddingMap && mapBounds) {
        weddingMap.fitBounds(mapBounds, { padding: [60, 60] });
    }
}

/* ========================================================
   2. CONTAGEM REGRESSIVA (24 de Junho de 2028 às 11:00)
======================================================== */
function initCountdown() {
    const weddingDate = new Date('2028-06-24T11:00:00+01:00').getTime();

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    function update() {
        const now = new Date().getTime();
        const difference = weddingDate - now;

        if (difference <= 0) {
            daysEl.innerText = '00';
            hoursEl.innerText = '00';
            minutesEl.innerText = '00';
            secondsEl.innerText = '00';
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        daysEl.innerText = String(days).padStart(2, '0');
        hoursEl.innerText = String(hours).padStart(2, '0');
        minutesEl.innerText = String(minutes).padStart(2, '0');
        secondsEl.innerText = String(seconds).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
}

/* ========================================================
   3. MENU MOBILE
======================================================== */
function initMobileMenu() {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const navLinks = document.querySelectorAll('.mobile-nav-link');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }
}

/* ========================================================
   4. RSVP (CONFIRMAÇÃO DE PRESENÇA)
======================================================== */

// Contadores globais de acompanhantes
let adultsCount = 0;
let childrenCount = 0;
let babiesCount = 0;

function changeCount(type, delta) {
    if (type === 'adults') {
        adultsCount = Math.max(0, Math.min(8, adultsCount + delta));
        document.getElementById('adultsCount').innerText = adultsCount;
        renderNameFields('adults', adultsCount, 'adultsNames', 'Adulto');
    } else if (type === 'children') {
        childrenCount = Math.max(0, Math.min(8, childrenCount + delta));
        document.getElementById('childrenCount').innerText = childrenCount;
        renderNameFields('children', childrenCount, 'childrenNames', 'Criança');
    } else {
        babiesCount = Math.max(0, Math.min(8, babiesCount + delta));
        document.getElementById('babiesCount').innerText = babiesCount;
        renderNameFields('babies', babiesCount, 'babiesNames', 'Bebê');
    }
}

function renderNameFields(type, count, containerId, label) {
    const container = document.getElementById(containerId);
    if (!container) return;
    // Preservar valores já preenchidos
    const existing = [...container.querySelectorAll('input')].map(i => i.value);
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.placeholder = `Nome do ${label} ${i + 1} *`;
        inp.id = `${type}_name_${i}`;
        inp.value = existing[i] || '';
        inp.className = 'w-full px-4 py-2.5 rounded-xl border border-cream focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition text-sm bg-cream-pure';
        container.appendChild(inp);
    }
}

function initRSVP() {
    const rsvpForm = document.getElementById('rsvpForm');
    const rsvpSuccess = document.getElementById('rsvpSuccess');

    if (rsvpForm) {
        rsvpForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('rsvpName').value.trim();
            const phone = document.getElementById('rsvpPhone').value.trim();
            const email = document.getElementById('rsvpEmail').value.trim();
            const attending = document.querySelector('input[name="attending"]:checked').value;
            const diet = document.getElementById('rsvpDiet').value.trim();
            const message = document.getElementById('rsvpMessage').value.trim();

            // Coletar nomes dos adultos
            const adultsNames = Array.from({ length: adultsCount }, (_, i) =>
                document.getElementById(`adults_name_${i}`)?.value.trim() || ''
            );
            // Coletar nomes das crianças
            const childrenNames = Array.from({ length: childrenCount }, (_, i) =>
                document.getElementById(`children_name_${i}`)?.value.trim() || ''
            );
            // Coletar nomes dos bebês
            const babiesNames = Array.from({ length: babiesCount }, (_, i) =>
                document.getElementById(`babies_name_${i}`)?.value.trim() || ''
            );

            const confirmationData = {
                id: Date.now(),
                name,
                phone,
                email,
                attending: attending === 'yes',
                adultsCount,
                adultsNames,
                childrenCount,
                childrenNames,
                babiesCount,
                babiesNames,
                guestsCount: adultsCount + childrenCount + babiesCount, // retrocompatibilidade
                diet,
                message,
                timestamp: new Date().toISOString()
            };

            const stored = JSON.parse(localStorage.getItem('casamento_rsvps') || '[]');
            stored.push(confirmationData);
            localStorage.setItem('casamento_rsvps', JSON.stringify(stored));

            // Confetes na paleta de cores oficial do casamento
            if (typeof confetti === 'function') {
                confetti({
                    particleCount: 130,
                    spread: 85,
                    origin: { y: 0.6 },
                    colors: WEDDING_COLORS
                });
            }

            rsvpForm.classList.add('hidden');
            rsvpSuccess.classList.remove('hidden');

            const successText = document.getElementById('rsvpSuccessText');
            if (attending === 'yes') {
                successText.innerHTML = `Obrigado, <strong>${name}</strong>! Sua presença na <strong>Capela em Loureira</strong> e na <strong>Quinta da Ramila</strong> foi confirmada. Mal podemos esperar para celebrar este dia mágico com você!`;
            } else {
                successText.innerHTML = `Obrigado por nos avisar, <strong>${name}</strong>. Sentiremos muito a sua falta, mas você estará presente em nossas orações e coração!`;
            }

            if (window.lucide) lucide.createIcons();
        });
    }
}

function resetRsvpForm() {
    const form = document.getElementById('rsvpForm');
    const success = document.getElementById('rsvpSuccess');
    if (form && success) {
        form.reset();
        // Resetar contadores
        adultsCount = 0;
        childrenCount = 0;
        babiesCount = 0;
        const adultsCountEl = document.getElementById('adultsCount');
        const childrenCountEl = document.getElementById('childrenCount');
        if (adultsCountEl) adultsCountEl.innerText = '0';
        if (childrenCountEl) childrenCountEl.innerText = '0';
        const babiesCountEl = document.getElementById('babiesCount');
        if (babiesCountEl) babiesCountEl.innerText = '0';
        const adultsNamesEl = document.getElementById('adultsNames');
        const childrenNamesEl = document.getElementById('childrenNames');
        if (adultsNamesEl) adultsNamesEl.innerHTML = '';
        if (childrenNamesEl) childrenNamesEl.innerHTML = '';
        const babiesNamesEl = document.getElementById('babiesNames');
        if (babiesNamesEl) babiesNamesEl.innerHTML = '';
        form.classList.remove('hidden');
        success.classList.add('hidden');
    }
}

/* ========================================================
   5. PRESENTE DIRETO VIA MB WAY & MODAL DE PRESENTES
======================================================== */
const MBWAY_PHONE = "+351 917 594 577";
const PIX_KEY = "luiz.machado.henrique@gmail.com";

function copyMbWayFromModal() {
    navigator.clipboard.writeText(MBWAY_PHONE).then(() => {
        alert('Contacto MB WAY copiado com sucesso!\n' + MBWAY_PHONE);
    }).catch(() => {
        prompt('Copie o contacto MB WAY:', MBWAY_PHONE);
    });
}

function copyPixFromModal() {
    navigator.clipboard.writeText(PIX_KEY).then(() => {
        alert('Chave Pix copiada com sucesso!\n' + PIX_KEY);
    }).catch(() => {
        prompt('Copie a chave Pix:', PIX_KEY);
    });
}

function openGiftModal(title, value) {
    const modal = document.getElementById('giftModal');
    const modalTitle = document.getElementById('giftModalTitle');
    const modalValue = document.getElementById('giftModalValue');

    if (modal && modalTitle && modalValue) {
        modalTitle.innerText = title;
        modalValue.innerText = value === 'Livre' ? 'Valor Livre à sua escolha' : value;
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    }
}

function closeGiftModal() {
    const modal = document.getElementById('giftModal');
    if (modal) modal.classList.add('hidden');
}

function confirmGiftModal() {
    closeGiftModal();
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: WEDDING_COLORS
        });
    }
    alert('Nossa eterna gratidão pelo seu carinho e generosidade! Nos vemos em breve! ❤️');
}

/* ========================================================
   6. MURAL DE RECADOS
======================================================== */
const DEFAULT_MESSAGES = [
    {
        id: 1,
        name: "Juliana & Miguel",
        relation: "Madrinha & Padrinho",
        message: "Ver esse amor crescer e culminar nessa celebração linda na Capela de Loureira e na Quinta da Ramila é uma emoção indescritível. Que a felicidade de vocês seja eterna!",
        date: "Ontem",
        likes: 15
    },
    {
        id: 2,
        name: "Mariana Silva",
        relation: "Amiga de Infância",
        message: "Carolina, você vai ser a noiva mais deslumbrante do mundo! E Luiz, cuide bem da nossa amiga. A festa na Quinta da Ramila vai ser épica!",
        date: "2 dias atrás",
        likes: 9
    },
    {
        id: 3,
        name: "Família Pereira",
        relation: "Tios e Primos",
        message: "Que Deus abençoe ricamente este lar que se inicia com sabedoria, união e muito amor. Parabéns ao casal!",
        date: "Semana passada",
        likes: 6
    }
];

function initGuestbook() {
    const form = document.getElementById('guestbookForm');
    const storedMessages = localStorage.getItem('casamento_recados');
    if (storedMessages === null) {
        localStorage.setItem('casamento_recados', JSON.stringify(DEFAULT_MESSAGES));
    } else {
        const messages = JSON.parse(storedMessages);
        let updated = false;
        const familyMessage = messages.find(message => message.name === 'Família Ferreira');
        if (familyMessage) {
            familyMessage.name = 'Família Pereira';
            updated = true;
        }
        const friendMessage = messages.find(message => message.message && message.message.startsWith('Carol,'));
        if (friendMessage) {
            friendMessage.message = friendMessage.message.replace('Carol,', 'Carolina,');
            updated = true;
        }
        if (updated) {
            localStorage.setItem('casamento_recados', JSON.stringify(messages));
        }
    }

    renderGuestbook();

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('guestbookName').value.trim();
            const relation = document.getElementById('guestbookRelation').value.trim() || 'Convidado Especial';
            const message = document.getElementById('guestbookMsg').value.trim();

            const stored = JSON.parse(localStorage.getItem('casamento_recados') || '[]');
            const newMsg = {
                id: Date.now(),
                name,
                relation,
                message,
                date: 'Agora mesmo',
                likes: 1
            };

            stored.unshift(newMsg);
            localStorage.setItem('casamento_recados', JSON.stringify(stored));
            form.reset();
            renderGuestbook();

            if (typeof confetti === 'function') {
                confetti({
                    particleCount: 60,
                    spread: 60,
                    origin: { y: 0.8 },
                    colors: WEDDING_COLORS
                });
            }
        });
    }
}

function renderGuestbook() {
    const list = document.getElementById('guestbookList');
    if (!list) return;

    const messages = JSON.parse(localStorage.getItem('casamento_recados') || '[]');

    list.innerHTML = messages.map(msg => `
        <div class="bg-white border border-sand/40 rounded-2xl p-5 transition hover:shadow-soft">
            <div class="flex items-start justify-between gap-4 mb-2">
                <div>
                    <h4 class="font-serif text-lg font-semibold text-teal-dark leading-tight">${escapeHTML(msg.name)}</h4>
                    <span class="text-xs text-teal font-semibold">${escapeHTML(msg.relation)}</span>
                </div>
                <span class="text-[11px] text-teal-dark/50 whitespace-nowrap">${msg.date}</span>
            </div>
            <p class="text-teal-dark/80 text-sm leading-relaxed mb-3">${escapeHTML(msg.message)}</p>
            <div class="flex items-center gap-2">
                <button onclick="likeMessage(${msg.id})" class="inline-flex items-center gap-1.5 text-xs text-teal-dark/70 hover:text-red-500 transition py-1 px-2.5 rounded-lg bg-cream-pure border border-cream">
                    <i data-lucide="heart" class="w-3.5 h-3.5 fill-red-400 text-red-500"></i>
                    <span>${msg.likes || 0}</span>
                </button>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

function likeMessage(id) {
    const messages = JSON.parse(localStorage.getItem('casamento_recados') || '[]');
    const target = messages.find(m => m.id === id);
    if (target) {
        target.likes = (target.likes || 0) + 1;
        localStorage.setItem('casamento_recados', JSON.stringify(messages));
        renderGuestbook();
    }
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g,
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

/* ========================================================
   7. ADICIONAR AO GOOGLE CALENDAR
======================================================== */
function downloadCalendarEvent(type) {
    let title = "Casamento: Carolina & Luiz";
    let desc = "Celebração do Matrimônio de Carolina & Luiz na Capela de Santa Marta e Santo Amaro (Loureira).";
    let location = "Capela de Santa Marta e Santo Amaro, Largo da Capela, 2495-135 Loureira, Portugal";
    let start = "20280624T100000Z";
    let end = "20280625T030000Z";

    if (type === 'festa') {
        title = "Recepção de Casamento: Carolina & Luiz";
        desc = "Copo d'Água e celebração do casamento de Carolina & Luiz na Quinta da Ramila.";
        location = "Quinta da Ramila, Estrada N.ª Sr.ª da Ortiga 65, 2495-657 Fátima, Portugal";
        start = "20280624T130000Z";
    }

    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${start}/${end}&details=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    window.open(googleCalendarUrl, '_blank');
}

/* ========================================================
   8. CONTROLE DE MÚSICA DE FUNDO
======================================================== */
let isPlaying = false;
const audio = new Audio('https://cdn.pixabay.com/download/audio/2022/05/16/audio_c97feb4c52.mp3?filename=romantic-piano-112199.mp3');
audio.loop = true;

function initMusicControl() {
    const btn = document.getElementById('musicToggleBtn');
    const statusText = document.getElementById('musicStatusText');

    if (btn && statusText) {
        btn.addEventListener('click', () => {
            if (!isPlaying) {
                audio.play().then(() => {
                    isPlaying = true;
                    statusText.innerText = 'Tocando...';
                    btn.classList.add('ring-2', 'ring-gold');
                }).catch(() => {
                    alert('Clique para permitir a reprodução de áudio.');
                });
            } else {
                audio.pause();
                isPlaying = false;
                statusText.innerText = 'Música';
                btn.classList.remove('ring-2', 'ring-gold');
            }
        });
    }
}
