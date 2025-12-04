// Seleciona os elementos necessários
const prevBtn = document.querySelector('.slider-nav.prev');
const nextBtn = document.querySelector('.slider-nav.next');
const sliderWrapper = document.getElementById('reviews-slider'); // Seleciona o wrapper do slider
const sliderItems = document.querySelectorAll('.slider-item');
const dots = document.querySelectorAll('.indicator-dot');
let currentIndex = 0;
const slideInterval = 5000; // Intervalo de 5 segundos para a passagem automática

// Variável para o temporizador de passagem automática
let autoSlideTimer;

// Função para avançar para o próximo slide
function nextSlide() {
    currentIndex = (currentIndex + 1) % sliderItems.length;
    updateSlider();
}

// Função para reiniciar o temporizador de passagem automática
function resetAutoSlide() {
    clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(nextSlide, slideInterval);
}

// Função para atualizar o slider
function updateSlider() {
    // 1. Implementa o movimento horizontal
    // O CSS define que cada item tem 100% de largura. O offset é o índice * 100%
    const offset = -currentIndex * 100;
    if (sliderWrapper) {
        sliderWrapper.style.transform = `translateX(${offset}%)`;
    }

    // 2. Implementa o efeito visual (opacidade e escala)
    sliderItems.forEach((item, index) => {
        if (index === currentIndex) {
            item.classList.add('active');
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
        } else {
            item.classList.remove('active');
            item.style.opacity = '0.5';
            item.style.transform = 'scale(0.9)';
        }
    });

    // 3. Atualiza os dots
    dots.forEach((dot, index) => {
        dot.classList.toggle('bg-aurora-primary', index === currentIndex);
        dot.classList.toggle('bg-gray-300', index !== currentIndex);
    });
}

// Evento para o botão anterior
if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + sliderItems.length) % sliderItems.length;
        updateSlider();
        resetAutoSlide(); // Reinicia o timer após interação manual
    });
}

// Evento para o botão próximo
if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % sliderItems.length;
        updateSlider();
        resetAutoSlide(); // Reinicia o timer após interação manual
    });
}

// Eventos para os dots
dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        currentIndex = index;
        updateSlider();
        resetAutoSlide(); // Reinicia o timer após interação manual
    });
});

// Inicializa o slider e inicia a passagem automática
updateSlider();
resetAutoSlide();
