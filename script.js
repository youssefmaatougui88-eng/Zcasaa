const entryGate = document.querySelector('#entry-gate');
const entryForm = document.querySelector('#entry-form');
const entryName = document.querySelector('#entry-name');
const entryPassword = document.querySelector('#entry-password');
const entryError = document.querySelector('#entry-error');
const entryMusicToggle = document.querySelector('#entry-music-toggle');

if (entryGate && entryForm) {
  entryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = entryName.value.trim();
    const password = entryPassword.value;

    if (name === 'zcasa' && password === 'casacoming') {
      entryGate.hidden = true;
      entryForm.reset();
      entryError.textContent = '';
      playSiteAudio();
      return;
    }

    entryError.textContent = 'Incorrect name or password.';
    entryPassword.select();
  });
}

const addToCartButtons = document.querySelectorAll(
  '#add-to-cart, #add-pants-to-cart, #add-set-to-cart'
);
const cartCountElement = document.querySelector('#cart-count');
const cartButton = document.querySelector('.cart-btn');
const cartDialog = document.querySelector('#cart-dialog');
const cartCloseButton = document.querySelector('.cart-close');
const cartItemsElement = document.querySelector('#cart-items');
const cartMessageElement = document.querySelector('#cart-message');
const cartOrderInfo = document.querySelector('#cart-order-info');
const cartTotalElement = document.querySelector('#cart-total');
const checkoutForm = document.querySelector('#checkout-form');
const placeOrderButton = document.querySelector('#place-order');
const siteAudio = document.querySelector('#site-audio');
const musicPlayer = siteAudio?.closest('.music-player');
const musicToggleButton = document.querySelector('#music-toggle');
const searchDialog = document.querySelector('#search-dialog');
const searchOpenButton = document.querySelector('#open-search');
const searchCloseButton = document.querySelector('#close-search');
const searchInput = document.querySelector('#store-search');
const searchResults = document.querySelectorAll('[data-search-item]');
const searchEmptyMessage = document.querySelector('#search-empty');

const cartItems = new Map();

function playSiteAudio() {
  if (!siteAudio) {
    return;
  }

  siteAudio.volume = 1;
  siteAudio.play().catch((error) => {
    console.warn('KTYB 6 playback could not start.', error);
  });
}

function updateMusicControls(isPlaying) {
  musicToggleButton?.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
  musicToggleButton?.setAttribute('aria-pressed', String(isPlaying));
  if (entryMusicToggle) {
    entryMusicToggle.textContent = isPlaying ? 'Pause music' : 'Play music';
    entryMusicToggle.setAttribute('aria-pressed', String(isPlaying));
  }
}

if (siteAudio && musicPlayer) {
  siteAudio.addEventListener('playing', () => {
    musicPlayer.classList.add('is-playing');
    updateMusicControls(true);
  });
  ['pause', 'ended', 'waiting', 'error'].forEach((eventName) => {
    siteAudio.addEventListener(eventName, () => {
      musicPlayer.classList.remove('is-playing');
      updateMusicControls(false);
    });
  });
  musicToggleButton?.addEventListener('click', () => {
    if (siteAudio.paused) {
      playSiteAudio();
    } else {
      siteAudio.pause();
    }
  });

}

entryMusicToggle?.addEventListener('click', () => {
  if (!siteAudio) {
    return;
  }

  if (siteAudio.paused) {
    playSiteAudio();
  } else {
    siteAudio.pause();
  }
});

document.querySelectorAll('[data-size-picker]').forEach((picker) => {
  const sizeSelect = document.querySelector(`#${picker.dataset.selectId}`);
  if (!sizeSelect) {
    console.error(`Size selector "${picker.dataset.selectId}" was not found.`);
    return;
  }

  picker.querySelectorAll('[data-size]').forEach((sizeButton) => {
    sizeButton.addEventListener('click', () => {
      sizeSelect.value = sizeButton.dataset.size;
      picker.querySelectorAll('[data-size]').forEach((button) => {
        const isSelected = button === sizeButton;
        button.classList.toggle('is-selected', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
      });
    });
  });
});

function filterSearchResults() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  searchResults.forEach((result) => {
    const matches = result.dataset.searchTerms.includes(query);
    result.hidden = !matches;
    visibleCount += Number(matches);
  });

  searchEmptyMessage.hidden = visibleCount > 0;
}

searchOpenButton.addEventListener('click', () => {
  if (!searchDialog.open) {
    searchDialog.showModal();
    searchInput.focus();
  }
});
searchCloseButton.addEventListener('click', () => searchDialog.close());
searchDialog.addEventListener('click', (event) => {
  if (event.target === searchDialog) {
    searchDialog.close();
  }
});
searchInput.addEventListener('input', filterSearchResults);
searchResults.forEach((result) => {
  result.addEventListener('click', () => searchDialog.close());
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.body.classList.add('has-reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
}

function renderCart(statusMessage) {
  cartItemsElement.replaceChildren();

  let itemCount = 0;
  let subtotal = 0;

  cartItems.forEach((item, productId) => {
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;

    const listItem = document.createElement('li');
    listItem.className = 'cart-item';

    const sizeDescription = [
      item.hoodieSize ? `hoodie ${item.hoodieSize}` : '',
      item.pantsSize ? `pants ${item.pantsSize}` : ''
    ].filter(Boolean).join(', ');
    const itemDescription = `${item.name}${sizeDescription ? ` (${sizeDescription})` : ''}`;
    const summary = document.createElement('div');
    const name = document.createElement('span');
    name.className = 'cart-item-name';
    name.textContent = `${item.name}${item.hoodieSize ? ` · Hoodie ${item.hoodieSize}` : ''}${item.pantsSize ? ` · Pants ${item.pantsSize}` : ''}`;

    const price = document.createElement('span');
    price.className = 'cart-item-price';
    price.textContent = `${item.quantity} × ${item.price} TND · ${item.price * item.quantity} TND`;

    const quantityLabel = document.createElement('label');
    quantityLabel.className = 'cart-quantity-label';
    quantityLabel.textContent = 'Qty';
    const quantityInput = document.createElement('input');
    quantityInput.className = 'cart-quantity';
    quantityInput.type = 'number';
    quantityInput.min = '1';
    quantityInput.max = '999';
    quantityInput.step = '1';
    quantityInput.value = String(item.quantity);
    quantityInput.setAttribute('aria-label', `Quantity of ${itemDescription}`);
    quantityInput.addEventListener('change', () => {
      const quantity = Number(quantityInput.value);
      if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999) {
        quantityInput.value = String(item.quantity);
        return;
      }
      item.quantity = quantity;
      renderCart('Cart updated.');
    });
    quantityLabel.append(quantityInput);

    const removeButton = document.createElement('button');
    removeButton.className = 'cart-remove';
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.setAttribute('aria-label', `Remove ${itemDescription} from cart`);
    removeButton.addEventListener('click', () => {
      cartItems.delete(productId);
      renderCart(`${item.name} removed from your cart.`);
    });

    summary.append(name, price);
    listItem.append(summary, quantityLabel, removeButton);
    cartItemsElement.append(listItem);
  });

  cartCountElement.textContent = String(itemCount);
  cartTotalElement.textContent = `${subtotal} TND`;
  cartOrderInfo.hidden = itemCount === 0;
  checkoutForm.hidden = itemCount === 0;
  cartMessageElement.textContent =
    statusMessage || (itemCount === 0 ? 'Your cart is empty.' : 'Your selection is ready to review.');
}

function openCart() {
  if (!cartDialog.open) {
    cartDialog.showModal();
  }
}

cartButton.addEventListener('click', openCart);
cartCloseButton.addEventListener('click', () => cartDialog.close());
cartDialog.addEventListener('click', (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  }
});

addToCartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.dataset.productId;
    const price = Number(button.dataset.productPrice);
    const name = button.dataset.productName;

    if (!productId || !name || !Number.isFinite(price) || price <= 0) {
      console.error('This product could not be added because its cart details are invalid.');
      cartMessageElement.textContent = 'This item could not be added. Please try again.';
      openCart();
      return;
    }

    const hoodieSize = productId === 'hoodie'
      ? document.querySelector('#hoodie-size').value
      : productId === 'full-set'
        ? document.querySelector('#set-hoodie-size').value
        : null;
    const pantsSize = productId === 'pants'
      ? document.querySelector('#pants-size').value
      : productId === 'full-set'
        ? document.querySelector('#set-pants-size').value
        : null;
    const itemKey = `${productId}:${hoodieSize || ''}:${pantsSize || ''}`;
    const existingItem = cartItems.get(itemKey);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cartItems.set(itemKey, {
        productId,
        name,
        price,
        quantity: 1,
        hoodieSize,
        pantsSize
      });
    }

    renderCart(`${name} added to your cart.`);
    button.textContent = 'Added to cart';
    window.setTimeout(() => {
      button.textContent =
        productId === 'full-set' ? 'SHOP THE FULL SET →' : `Add to cart · ${price} TND`;
    }, 900);

    if (productId === 'full-set') {
      openCart();
    }
  });
});

checkoutForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (cartItems.size === 0 || !checkoutForm.reportValidity()) {
    return;
  }

  const config = window.CASA_SUPABASE_CONFIG;
  if (!config?.url || !config?.anonKey) {
    cartMessageElement.textContent =
      'Online ordering is not configured yet. Please try again later; your order was not submitted.';
    return;
  }

  const formData = new FormData(checkoutForm);
  const order = {
    customer: {
      full_name: String(formData.get('fullName')).trim(),
      phone: String(formData.get('phone')).trim(),
      city: String(formData.get('city')).trim(),
      address: String(formData.get('address')).trim()
    },
    items: Array.from(cartItems.values(), (item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      hoodie_size: item.hoodieSize,
      pants_size: item.pantsSize
    }))
  };

  placeOrderButton.disabled = true;
  placeOrderButton.textContent = 'Submitting order…';
  cartMessageElement.textContent = 'Submitting your Cash on Delivery order…';

  try {
    const response = await fetch(`${config.url.replace(/\/+$/, '')}/functions/v1/create-order`, {
      method: 'POST',
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(order)
    });

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error('The order service returned an invalid response.');
    }

    if (!response.ok) {
      throw new Error(result.error || 'The order could not be saved. Please try again.');
    }
    if (typeof result.order_number !== 'string' || !result.order_number) {
      throw new Error('The order service did not confirm a saved order.');
    }

    cartItems.clear();
    checkoutForm.reset();
    renderCart(`Order ${result.order_number} was submitted successfully. Payment is due on delivery.`);
  } catch (error) {
    console.error('COD order submission failed:', error);
    cartMessageElement.textContent = `${error.message} Your cart is still available; no order was confirmed.`;
  } finally {
    placeOrderButton.disabled = false;
    placeOrderButton.textContent = 'Place Order';
  }
});

renderCart();
