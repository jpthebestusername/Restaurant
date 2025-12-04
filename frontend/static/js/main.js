// Inicialização do carrinho
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let cartVisible = false;
let isDragging = false;
let offsetX, offsetY;
const cartElement = document.getElementById('cart');

// Função para tornar o carrinho arrastável
function makeDraggable(element) {
  if (!element) return; // Adicionado para garantir que o elemento existe

  const header = element.querySelector('.cart-header');
  
  if (header) { // Adicionado para garantir que o header existe
    header.addEventListener('mousedown', startDrag);
    header.addEventListener('touchstart', startDrag);
  }
  
  function startDrag(e) {
    if (e.target.classList.contains('cart-close-btn') || 
        e.target.classList.contains('fa-times')) {
      return;
    }
    
    isDragging = true;
    
    const rect = element.getBoundingClientRect();
    if (e.type === 'mousedown') {
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
    } else {
      offsetX = e.touches[0].clientX - rect.left;
      offsetY = e.touches[0].clientY - rect.top;
    }
    
    element.style.cursor = 'grabbing';
    
    document.addEventListener('mousemove', dragElement);
    document.addEventListener('touchmove', dragElement);
    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchend', stopDrag);
    
    e.preventDefault();
  }
  
  function dragElement(e) {
    if (!isDragging) return;
    
    let x, y;
    
    if (e.type === 'mousemove') {
      x = e.clientX - offsetX;
      y = e.clientY - offsetY;
    } else {
      x = e.touches[0].clientX - offsetX;
      y = e.touches[0].clientY - offsetY;
    }
    
    const maxX = window.innerWidth - element.offsetWidth;
    const maxY = window.innerHeight - element.offsetHeight;
    
    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));
    
    element.style.left = x + 'px';
    element.style.top = y + 'px';
    element.style.right = 'auto';
    element.style.transform = 'none';
  }
  
  function stopDrag() {
    isDragging = false;
    element.style.cursor = 'grab';
    
    document.removeEventListener('mousemove', dragElement);
    document.removeEventListener('touchmove', dragElement);
    document.removeEventListener('mouseup', stopDrag);
    document.removeEventListener('touchend', stopDrag);
  }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
  if (cartElement) { // Verificação adicional no ponto de chamada
    makeDraggable(cartElement);
  }
  updateCartDisplay();
  initializeAllSliders();
  setupMenuNavigation();
  setupSwipeGestures();
});

// Mostrar/ocultar carrinho
function toggleCart() {
  if (!cartElement) return; // Adicionado para evitar erro se o elemento não existir
  cartElement.classList.toggle('visible');
  cartVisible = !cartVisible;
  
  if (cartVisible) {
    setTimeout(() => {
      if (cartVisible) {
        toggleCart();
      }
    }, 30000);
  }
}

// Formatar preço
function formatPrice(price) {
  return price.toLocaleString('pt-BR', { 
    style: 'currency', 
    currency: 'BRL',
    minimumFractionDigits: 2
  });
}

// Atualizar contador do carrinho
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCountElement = document.getElementById('cart-count');
  if (cartCountElement) { // Adicionado verificação
    cartCountElement.textContent = count;
  }
  
  if (count > 0) {
    const cartPreview = document.getElementById('cart-preview');
    if (cartPreview) { // Adicionado verificação
      cartPreview.classList.add('animate__animated', 'animate__pulse');
      setTimeout(() => {
        cartPreview.classList.remove('animate__animated', 'animate__pulse');
      }, 500);
    }
  }
}

// Atualizar total do carrinho
function updateCartTotal() {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const formattedTotal = formatPrice(total);
  const cartTotalElement = document.getElementById('cart-total');
  const cartTotalPreviewElement = document.getElementById('cart-total-preview');

  if (cartTotalElement) { // Adicionado verificação
    cartTotalElement.textContent = formattedTotal;
  }
  if (cartTotalPreviewElement) { // Adicionado verificação
    cartTotalPreviewElement.textContent = formattedTotal;
  }
}

// Atualizar exibição do carrinho
function updateCartDisplay() {
  const cartItems = document.getElementById('cart-items');
  if (!cartItems) return;

  cartItems.innerHTML = '';

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="text-center py-8 text-gray-400" style="padding: 1rem;">
        <i class="fas fa-shopping-basket text-3xl mb-2 opacity-50"></i>
        <p class="text-sm font-medium mb-1">Seu carrinho está vazio</p>
        <p class="text-xs">Adicione itens do cardápio</p>
      </div>
    `;
  } else {
    cart.forEach((item, index) => {
      const itemElement = document.createElement('div');
      itemElement.className = 'cart-item added';
      itemElement.innerHTML = `
        <div style="display: flex; align-items: center;">
          <div class="cart-item-img">
            <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div style="flex-grow: 1;">
            <div style="display: flex; justify-content: space-between;">
              <h4 class="cart-item-name">${item.name}</h4>
              <button class="remove-item-btn" onclick="removeItem(${index})">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
            <p class="cart-item-price">${formatPrice(item.price)}</p>
            <div class="quantity-control">
              <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
              <span class="quantity-display">${item.quantity}</span>
              <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
            </div>
          </div>
        </div>
      `;
      cartItems.appendChild(itemElement);
    });
  }

  updateCartTotal();
  updateCartCount();
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Adicionar item ao carrinho
function addToCart(item) {
  const existingItem = cart.find(i => i.id === item.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1,
      observation: ''
    });
  }
  
  updateCartDisplay();
  
  const button = event.currentTarget;
  button.classList.add('added');
  setTimeout(() => {
    button.classList.remove('added');
  }, 500);

  if (!cartVisible) {
    toggleCart();
  }
}

// Atualizar quantidade de um item
function updateQuantity(index, change) {
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  updateCartDisplay();
}

// Remover item do carrinho
function removeItem(index) {
  cart.splice(index, 1);
  updateCartDisplay();
  
  if (cart.length === 0 && cartVisible) {
    toggleCart();
  }
}

// Finalizar pedido
function finalizarPedido() {
  if (cart.length === 0) {
    showToast('Adicione itens ao carrinho antes de finalizar o pedido', 'error');
    return;
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  window.location.href = '/pedido';
}

// Mostrar notificação
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

// Slider de produtos
const sliders = {};

function initializeAllSliders() {
  ['carnes', 'lanches', 'massas', 'sobremesas', 'bebidas'].forEach(sectionId => {
    initializeSlider(sectionId);
  });
}

function initializeSlider(sectionId) {
  const slider = document.getElementById(`${sectionId}-slider`);
  if (!slider) return;

  sliders[sectionId] = {
    wrapper: slider,
    items: Array.from(slider.getElementsByClassName('slider-item')),
    currentIndex: 0
  };

  updateSliderPosition(sectionId);
  updateSliderButtons(sectionId);
}

function updateSliderPosition(sectionId) {
  const slider = sliders[sectionId];
  if (!slider) return;

  slider.items.forEach(item => item.classList.remove('active'));

  slider.items[slider.currentIndex]?.classList.add('active');
  slider.items[slider.currentIndex + 1]?.classList.add('active');
  slider.items[slider.currentIndex + 2]?.classList.add('active');

  const itemWidth = slider.items[0]?.offsetWidth || 300;
  const gap = 32;
  const offset = -(slider.currentIndex * (itemWidth + gap));
  slider.wrapper.style.transform = `translateX(${offset}px)`;
}

function updateSliderButtons(sectionId) {
  const slider = sliders[sectionId];
  if (!slider) return;

  const maxIndex = Math.max(0, slider.items.length - 3);
  const prevBtn = document.getElementById(`${sectionId}-prev`);
  const nextBtn = document.getElementById(`${sectionId}-next`);
  
  if (prevBtn) {
    prevBtn.disabled = slider.currentIndex === 0;
    prevBtn.style.opacity = slider.currentIndex === 0 ? '0.5' : '1';
  }
  
  if (nextBtn) {
    nextBtn.disabled = slider.currentIndex >= maxIndex;
    nextBtn.style.opacity = slider.currentIndex >= maxIndex ? '0.5' : '1';
  }
}

window.slideSection = function(sectionId, direction) {
  const slider = sliders[sectionId];
  if (!slider) return;

  const maxIndex = Math.max(0, slider.items.length - 3);

  if (direction === 'next' && slider.currentIndex < maxIndex) {
    slider.currentIndex += 1;
  } else if (direction === 'prev' && slider.currentIndex > 0) {
    slider.currentIndex -= 1;
  }

  updateSliderPosition(sectionId);
  updateSliderButtons(sectionId);
}

// Navegação do menu
function setupMenuNavigation() {
  const sections = document.querySelectorAll('.menu-section');
  const menuLinks = document.querySelectorAll('.menu-link');
  
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '-20px 0px 0px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        menuLinks.forEach(link => {
          const linkHref = link.getAttribute('href').substring(1);
          link.classList.toggle('active', linkHref === id);
        });
      }
    });
  }, observerOptions);
  
  sections.forEach(section => observer.observe(section));

  menuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      const targetSection = document.getElementById(targetId);
      
      if (targetSection) {
        const offset = 20;
        
        window.scrollTo({
          top: targetSection.offsetTop - offset,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Gestos de swipe para mobile
function setupSwipeGestures() {
  let touchStartX = 0;
  let touchEndX = 0;

  document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  document.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const minSwipeDistance = 50;
    const swipeDistance = touchEndX - touchStartX;

    if (Math.abs(swipeDistance) < minSwipeDistance) return;

    const sections = document.querySelectorAll('.menu-section');
    let currentSection = null;

    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight/2 && rect.bottom >= window.innerHeight/2) {
        currentSection = section;
      }
    });

    if (currentSection) {
      const sectionId = currentSection.id;
      if (swipeDistance > 0) {
        slideSection(sectionId, 'prev');
      } else {
        slideSection(sectionId, 'next');
      }
    }
  }
}

// Ajustes de responsividade
function handleResize() {
  initializeAllSliders();
}

let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(handleResize, 200);
});
