(function () {
  'use strict';

  // -------------------------------------------------------------------------
  // Shared commerce UI: product cards and the image gallery lightbox.
  //
  // The module is defined before the widget boots so the dashboard tester can
  // load this very file with data-commerce-only="1" and render byte-for-byte
  // identical cards and galleries without starting the chat panel. Keeping a
  // single implementation is what guarantees the tester matches the live CDN
  // widget.
  // -------------------------------------------------------------------------
  if (!window.ChatOrielCommerce) {
    window.ChatOrielCommerce = (function () {
      var CSS = [
        '.cp-commerce{margin-top:10px;display:flex;flex-direction:column;gap:10px;white-space:normal;}',
        '.cp-product-card{display:flex;flex-direction:column;width:100%;border:1px solid #e2e8f0;border-radius:12px;background:#fff;overflow:hidden;}',
        '.cp-product-media{position:relative;display:block;width:100%;aspect-ratio:4/3;border:0;margin:0;padding:0;background:#f1f5f9;cursor:zoom-in;overflow:hidden;font:inherit;}',
        '.cp-product-media img{display:block;width:100%;height:100%;object-fit:cover;}',
        '.cp-product-media--empty{display:flex;align-items:center;justify-content:center;cursor:default;color:#cbd5e1;}',
        '.cp-product-media--empty svg{width:40px;height:40px;}',
        '.cp-product-media-badge{position:absolute;right:8px;bottom:8px;background:rgba(15,23,42,.72);color:#fff;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;line-height:1.5;}',
        '.cp-product-body{display:flex;flex-direction:column;gap:3px;padding:10px 12px 0;}',
        '.cp-product-name{font-size:14px;font-weight:600;line-height:1.35;color:#1e293b;}',
        '.cp-product-code{font-size:11px;color:#94a3b8;}',
        '.cp-product-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px;margin-top:2px;}',
        '.cp-product-price{font-size:14px;font-weight:700;color:#1e293b;}',
        '.cp-product-was{font-size:12px;color:#94a3b8;text-decoration:line-through;}',
        '.cp-product-stock{font-size:11px;color:#64748b;}',
        '.cp-product-stock--out{color:#b91c1c;font-weight:600;}',
        '.cp-variant-select{width:100%;margin-top:6px;font-size:12px;padding:6px 8px;border:1px solid #e2e8f0;border-radius:7px;font-family:inherit;background:#fff;color:#1e293b;}',
        '.cp-product-footer{display:flex;justify-content:flex-end;padding:10px 12px 12px;}',
        '.cp-order-btn{border:none;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:600;color:#fff;background:#6366f1;cursor:pointer;font-family:inherit;}',
        '.cp-order-btn:hover{background:#4338ca;}',
        '.cp-order-btn:disabled{opacity:.6;cursor:not-allowed;}',
        '.cp-lightbox{position:fixed;inset:0;z-index:2147483010;background:rgba(15,23,42,.92);display:flex;align-items:center;justify-content:center;padding:24px;}',
        '.cp-lightbox-stage{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px;max-width:min(920px,100%);max-height:100%;}',
        '.cp-lightbox-img{display:block;max-width:100%;max-height:calc(100vh - 220px);object-fit:contain;border-radius:10px;background:#0f172a;}',
        '.cp-lightbox-count{font-size:12px;color:#cbd5e1;}',
        '.cp-lightbox-close{position:absolute;top:-14px;right:-14px;width:34px;height:34px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;}',
        '.cp-lightbox-close:hover{background:rgba(255,255,255,.3);}',
        '.cp-lightbox-nav{position:absolute;top:50%;margin-top:-20px;width:40px;height:40px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;}',
        '.cp-lightbox-nav:hover{background:rgba(255,255,255,.3);}',
        '.cp-lightbox-prev{left:-56px;}',
        '.cp-lightbox-next{right:-56px;}',
        '.cp-lightbox-nav:disabled{display:none;}',
        '.cp-lightbox-thumbs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-height:76px;overflow-y:auto;}',
        '.cp-lightbox-thumb{width:56px;height:56px;padding:0;border:2px solid transparent;border-radius:8px;overflow:hidden;background:#1e293b;cursor:pointer;opacity:.7;}',
        '.cp-lightbox-thumb img{display:block;width:100%;height:100%;object-fit:cover;}',
        '.cp-lightbox-thumb.cp-active{border-color:#fff;opacity:1;}',
        '@media (max-width:640px){.cp-lightbox{padding:12px;}.cp-lightbox-prev{left:4px;}.cp-lightbox-next{right:4px;}.cp-lightbox-img{max-height:calc(100vh - 200px);}}',
      ].join('');

      function el(tag, attrs, children) {
        var node = document.createElement(tag);
        if (attrs) {
          Object.keys(attrs).forEach(function (key) {
            var value = attrs[key];
            if (key === 'text') node.textContent = value;
            else if (key === 'html') node.innerHTML = value;
            else if (key.indexOf('on') === 0) node.addEventListener(key.slice(2), value);
            else if (value === true) node.setAttribute(key, '');
            else if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value);
          });
        }
        (children || []).forEach(function (child) { node.appendChild(child); });
        return node;
      }

      function safeUrl(url) {
        return /^https?:\/\//i.test(String(url || '')) ? String(url) : '';
      }

      function money(value) {
        return '৳' + Number(value || 0).toFixed(2);
      }

      function iconImage() {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/></svg>';
      }

      function iconClose() {
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      }

      /**
       * Collect every usable photo for a product: main image, gallery images
       * and variant pictures, in that order, de-duplicated and capped.
       */
      function galleryFor(product) {
        var seen = {};
        var images = [];

        function add(url) {
          var value = safeUrl(url);
          if (!value || seen[value]) return;
          seen[value] = true;
          images.push(value);
        }

        add(product.image);
        if (Array.isArray(product.gallery)) product.gallery.forEach(add);
        if (Array.isArray(product.variants)) {
          product.variants.forEach(function (variant) { add(variant && variant.picture); });
        }

        return images.slice(0, 12);
      }

      function openLightbox(images, startIndex, mount) {
        if (!images || !images.length) return;

        var index = Math.min(Math.max(Number(startIndex) || 0, 0), images.length - 1);
        var opener = document.activeElement;
        var overlay = el('div', { class: 'cp-lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Product photos' });
        var stage = el('div', { class: 'cp-lightbox-stage' });
        var image = el('img', { class: 'cp-lightbox-img', src: images[index], alt: '' });
        var count = el('div', { class: 'cp-lightbox-count' });
        var thumbs = el('div', { class: 'cp-lightbox-thumbs' });

        var closeBtn = el('button', {
          type: 'button',
          class: 'cp-lightbox-close',
          'aria-label': 'Close photos',
          html: iconClose(),
          onclick: close,
        });
        var prevBtn = el('button', {
          type: 'button',
          class: 'cp-lightbox-nav cp-lightbox-prev',
          'aria-label': 'Previous photo',
          text: '‹',
          onclick: function () { show(index - 1); },
        });
        var nextBtn = el('button', {
          type: 'button',
          class: 'cp-lightbox-nav cp-lightbox-next',
          'aria-label': 'Next photo',
          text: '›',
          onclick: function () { show(index + 1); },
        });

        images.forEach(function (url, thumbIndex) {
          var thumb = el('button', {
            type: 'button',
            class: 'cp-lightbox-thumb',
            'aria-label': 'Photo ' + (thumbIndex + 1),
            onclick: function () { show(thumbIndex); },
          });
          thumb.appendChild(el('img', { src: url, alt: '', loading: 'lazy' }));
          thumbs.appendChild(thumb);
        });

        stage.appendChild(closeBtn);
        stage.appendChild(prevBtn);
        stage.appendChild(image);
        stage.appendChild(nextBtn);
        if (images.length > 1) {
          stage.appendChild(count);
          stage.appendChild(thumbs);
        }
        overlay.appendChild(stage);

        function update() {
          image.src = images[index];
          count.textContent = (index + 1) + ' / ' + images.length;
          prevBtn.disabled = images.length < 2;
          nextBtn.disabled = images.length < 2;
          Array.prototype.forEach.call(thumbs.children, function (thumb, thumbIndex) {
            thumb.classList.toggle('cp-active', thumbIndex === index);
          });
        }

        function show(next) {
          index = (next + images.length) % images.length;
          update();
        }

        function close() {
          document.removeEventListener('keydown', onKey, true);
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          if (opener && opener.focus) {
            try { opener.focus(); } catch (e) { /* element may be gone */ }
          }
        }

        function onKey(event) {
          if (event.key === 'Escape') {
            event.preventDefault();
            close();
          } else if (event.key === 'ArrowLeft' && images.length > 1) {
            event.preventDefault();
            show(index - 1);
          } else if (event.key === 'ArrowRight' && images.length > 1) {
            event.preventDefault();
            show(index + 1);
          }
        }

        overlay.addEventListener('click', function (event) {
          if (event.target === overlay) close();
        });
        document.addEventListener('keydown', onKey, true);

        (mount || document.body).appendChild(overlay);
        update();
        closeBtn.focus();
      }

      function productCard(product, options) {
        options = options || {};
        var images = galleryFor(product);
        var card = el('div', { class: 'cp-product-card', 'data-product-card': '' });

        if (images.length) {
          var media = el('button', {
            type: 'button',
            class: 'cp-product-media',
            'aria-label': 'View ' + (images.length > 1 ? 'product photos' : 'product photo'),
            onclick: function () { openLightbox(images, 0, options.mount); },
          });
          media.appendChild(el('img', { src: images[0], alt: product.name || 'Product image', loading: 'lazy' }));
          if (images.length > 1) {
            media.appendChild(el('span', { class: 'cp-product-media-badge', text: images.length + ' photos' }));
          }
          card.appendChild(media);
        } else {
          var empty = el('div', { class: 'cp-product-media cp-product-media--empty', 'aria-hidden': 'true' });
          empty.innerHTML = iconImage();
          card.appendChild(empty);
        }

        var body = el('div', { class: 'cp-product-body' });
        body.appendChild(el('div', { class: 'cp-product-name', text: product.name || '' }));
        body.appendChild(el('div', {
          class: 'cp-product-code',
          text: 'Code: ' + String(product.code || ('#' + product.id)),
        }));

        var meta = el('div', { class: 'cp-product-meta' });
        // `discount` is an absolute amount, so the original price is the
        // effective price plus the discount.
        var discount = Number(product.discount) || 0;
        if (discount > 0) {
          meta.appendChild(el('span', { class: 'cp-product-was', text: money(Number(product.price) + discount) }));
        }
        meta.appendChild(el('span', { class: 'cp-product-price', text: money(product.price) }));
        if (product.stock !== null && product.stock !== undefined) {
          var out = Number(product.stock) <= 0;
          meta.appendChild(el('span', {
            class: 'cp-product-stock' + (out ? ' cp-product-stock--out' : ''),
            text: out ? 'Out of stock' : Number(product.stock) + ' in stock',
          }));
        }
        body.appendChild(meta);

        if (Array.isArray(product.variants) && product.variants.length) {
          var select = el('select', { class: 'cp-variant-select', 'aria-label': product.variant_label || 'Variant' });
          product.variants.forEach(function (variant) {
            select.appendChild(el('option', {
              value: String(variant.id),
              text: variant.name + ' — ' + money(variant.price) + (Number(variant.stock) === 0 ? ' (out of stock)' : ''),
            }));
          });
          body.appendChild(select);
        }
        card.appendChild(body);

        var footer = el('div', { class: 'cp-product-footer' });
        footer.appendChild(el('button', {
          type: 'button',
          class: 'cp-order-btn',
          text: 'Order',
          onclick: function (event) {
            var variantSelect = card.querySelector('.cp-variant-select');
            var variantId = variantSelect && variantSelect.value ? Number(variantSelect.value) : null;
            if (typeof options.onOrder === 'function') {
              options.onOrder(product, variantId, event.currentTarget);
            }
          },
        }));
        card.appendChild(footer);

        return card;
      }

      function productsNode(products, options) {
        var wrap = el('div', { class: 'cp-commerce' });
        (products || []).forEach(function (product) {
          wrap.appendChild(productCard(product, options));
        });
        return wrap;
      }

      function renderProducts(container, products, options) {
        var wrap = productsNode(products, options);
        container.appendChild(wrap);
        return wrap;
      }

      return {
        css: CSS,
        galleryFor: galleryFor,
        productCard: productCard,
        productsNode: productsNode,
        renderProducts: renderProducts,
        openLightbox: openLightbox,
      };
    })();
  }

  var script = document.currentScript;
  if (!script) {
    var scripts = document.getElementsByTagName('script');
    script = scripts[scripts.length - 1];
  }
  if (!script) return;

  // The dashboard tester loads this file only for the shared commerce UI.
  if (script.getAttribute && script.getAttribute('data-commerce-only') === '1') return;

  if (window.__chatorielLoaded) return;
  window.__chatorielLoaded = true;

  var widgetId = script.getAttribute('data-chatbot-id');
  if (!widgetId) {
    console.error('[ChatOriel] Missing data-chatbot-id attribute.');
    return;
  }

  // Built-in production API base. The data-api-url attribute on the script
  // tag overrides this (e.g. for local development against 127.0.0.1).
  var DEFAULT_API_URL = 'https://webdesignbd.click';

  var baseUrl = script.getAttribute('data-api-url') || DEFAULT_API_URL;

  var STATE = {
    config: null,
    conversationId: null,
    visitorToken: null,
    sessionToken: null,
    messages: [],
    sending: false,
    open: false,
  };

  try {
      var stored = localStorage.getItem("chatoriel_session_" + widgetId);
    if (stored) {
      var parsed = JSON.parse(stored);
      STATE.conversationId = parsed.conversationId || null;
      STATE.visitorToken = parsed.visitorToken || null;
      STATE.sessionToken = parsed.sessionToken || null;
      STATE.messages = parsed.messages || [];
    }
  } catch (e) {
    /* localStorage unavailable; ignore */
  }

  function persist() {
      try {
          localStorage.setItem(
              "chatoriel_session_" + widgetId,
              JSON.stringify({
                  sessionToken: STATE.sessionToken,
                  conversationId: STATE.conversationId,
                  visitorToken: STATE.visitorToken,
                  messages: STATE.messages.slice(-40),
              }),
          );
      } catch (e) {
          /* ignore */
      }
  }

  function api(path, options) {
    options = options || {};
    options.headers = Object.assign({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }, options.headers || {});
    return fetch(baseUrl.replace(/\/$/, '') + path, options).then(function (res) {
      return res.json().then(function (body) {
        return { ok: res.ok, status: res.status, body: body };
      }).catch(function () {
        return { ok: res.ok, status: res.status, body: {} };
      });
    });
  }

  // --- Shadow DOM host ------------------------------------------------------
  var host = document.createElement('div');
  host.setAttribute("data-chatoriel-widget", widgetId);
  host.style.all = 'initial';
  document.body.appendChild(host);

  var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null;
  var root = shadow || host;

  var style = document.createElement('style');
  style.textContent = [
    ':host{all:initial;}',
    '*{box-sizing:border-box;margin:0;padding:0;font-family:var(--cp-font,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif);}',
    '.cp-launcher{position:fixed;bottom:20px;right:20px;width:60px;height:60px;border-radius:50%;border:none;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.2);z-index:2147483000;transition:transform .15s ease;}',
    '.cp-launcher:hover{transform:scale(1.05);}',
    '.cp-launcher.cp-left{left:20px;right:auto;}',
    '.cp-panel{position:fixed;bottom:92px;right:20px;width:380px;max-width:calc(100vw - 40px);height:560px;max-height:calc(100vh - 120px);background:#fff;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.24);display:flex;flex-direction:column;overflow:hidden;z-index:2147483001;opacity:0;transform:translateY(12px) scale(.98);pointer-events:none;transition:opacity .18s ease,transform .18s ease;}',
    '.cp-panel.cp-open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto;}',
    '.cp-panel.cp-left{left:20px;right:auto;}',
    '.cp-header{padding:16px;color:#fff;display:flex;align-items:center;gap:12px;}',
    '.cp-header .cp-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-weight:700;}',
    '.cp-header .cp-title{font-size:15px;font-weight:600;line-height:1.2;}',
    '.cp-header .cp-subtitle{font-size:12px;opacity:.85;}',
    '.cp-header .cp-actions{margin-left:auto;display:flex;gap:6px;}',
    '.cp-btn{background:transparent;border:none;color:inherit;cursor:pointer;padding:6px;border-radius:6px;line-height:0;}',
    '.cp-btn:hover{background:rgba(255,255,255,.18);}',
    '.cp-body{flex:1;overflow-y:auto;padding:16px;background:#f8fafc;display:flex;flex-direction:column;gap:10px;}',
    '.cp-msg{max-width:82%;padding:10px 13px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word;}',
    '.cp-msg.cp-user{align-self:flex-end;color:#fff;border-bottom-right-radius:4px;}',
    '.cp-msg.cp-bot{align-self:flex-start;background:#fff;color:#1e293b;border:1px solid #e2e8f0;border-bottom-left-radius:4px;}',
    '.cp-msg.cp-error{background:#fef2f2;color:#b91c1c;border-color:#fecaca;}',
    '.cp-msg a{color:inherit;text-decoration:underline;}',
    '.cp-msg.cp-msg--wide{align-self:stretch;max-width:100%;}',
    '.cp-commerce-note{margin-top:8px;border:1px solid #e2e8f0;border-left-width:3px;border-radius:8px;padding:8px 10px;font-size:13px;background:#f0fdf4;white-space:normal;}',
    '.cp-order-form{margin-top:10px;border:1px solid #e2e8f0;border-radius:10px;padding:10px;background:#fff;white-space:normal;display:flex;flex-direction:column;gap:9px;}',
    '.cp-form-title{font-size:13px;font-weight:700;color:#1e293b;}',
    '.cp-form-section{font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#94a3b8;}',
    '.cp-form-items,.cp-form-fields{display:flex;flex-direction:column;gap:8px;}',
    '.cp-form-item{border:1px solid #e2e8f0;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;background:#f8fafc;}',
    '.cp-form-grid{display:flex;gap:6px;align-items:flex-end;}',
    '.cp-form-field{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#475569;flex:1;min-width:0;}',
    '.cp-form-label{font-weight:600;}',
    '.cp-form-input{width:100%;border:1px solid #cbd5e1;border-radius:6px;padding:6px 8px;font-size:12px;font-family:inherit;background:#fff;color:#1e293b;outline:none;}',
    '.cp-form-input:focus{border-color:#6366f1;}',
    '.cp-form-value{display:block;border:1px solid #e2e8f0;border-radius:6px;padding:6px 8px;font-size:12px;background:#f1f5f9;color:#1e293b;}',
    '.cp-form-field.cp-invalid .cp-form-input{border-color:#dc2626;background:#fef2f2;}',
    '.cp-form-error{color:#b91c1c;font-size:10px;min-height:0;}',
    '.cp-form-remove{border:1px solid #e2e8f0;background:#fff;color:#b91c1c;border-radius:6px;padding:6px 8px;font-size:11px;cursor:pointer;font-family:inherit;}',
    '.cp-form-add{border:1px dashed #cbd5e1;background:#fff;color:#475569;border-radius:6px;padding:6px 8px;font-size:11px;cursor:pointer;font-family:inherit;}',
    '.cp-form-actions{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:2px;}',
    '.cp-form-btn{border:none;border-radius:7px;padding:7px 11px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;color:#fff;background:#6366f1;}',
    '.cp-form-btn.cp-secondary{background:#f1f5f9;color:#334155;border:1px solid #e2e8f0;}',
    '.cp-form-btn:disabled{opacity:.6;cursor:not-allowed;}',
    '.cp-form-done{font-size:12px;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:8px 10px;}',
    '.cp-msg code{background:rgba(0,0,0,.06);padding:1px 4px;border-radius:4px;font-family:monospace;font-size:13px;}',
    '.cp-suggestions{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 8px;background:#f8fafc;}',
    '.cp-chip{border:1px solid #e2e8f0;background:#fff;color:#334155;border-radius:999px;padding:6px 12px;font-size:12px;cursor:pointer;}',
    '.cp-chip:hover{border-color:#94a3b8;}',
    '.cp-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;}',
    '.cp-dot{width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:cp-bounce 1.2s infinite;}',
    '.cp-dot:nth-child(2){animation-delay:.15s;}',
    '.cp-dot:nth-child(3){animation-delay:.3s;}',
    '@keyframes cp-bounce{0%,60%,100%{transform:translateY(0);opacity:.5;}30%{transform:translateY(-4px);opacity:1;}}',
    '.cp-footer{border-top:1px solid #e2e8f0;padding:10px;background:#fff;}',
    '.cp-inputrow{display:flex;gap:8px;align-items:flex-end;}',
    '.cp-input{flex:1;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;font-size:14px;resize:none;max-height:110px;outline:none;line-height:1.4;font-family:inherit;}',
    '.cp-input:focus{border-color:#94a3b8;}',
    '.cp-send{border:none;border-radius:12px;width:42px;height:42px;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;}',
    '.cp-send:disabled{opacity:.5;cursor:not-allowed;}',
    '.cp-handoff{display:block;width:100%;margin-top:8px;padding:9px 12px;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;border-radius:10px;font-size:13px;font-weight:500;cursor:pointer;font-family:inherit;}',
    '.cp-handoff:hover{border-color:#94a3b8;color:#1e293b;}',
    '.cp-handoff:disabled{opacity:.6;cursor:not-allowed;}',
    '.cp-branding{text-align:center;font-size:11px;color:#94a3b8;padding:6px 0 2px;}',
    '.cp-branding a{color:#64748b;text-decoration:none;}',
    '@media (max-width:480px){.cp-panel{right:0;left:0;bottom:0;width:100%;height:100%;max-height:100%;border-radius:0;}.cp-panel.cp-left{left:0;}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;}}',
  ].join('') + window.ChatOrielCommerce.css;
  root.appendChild(style);

  var wrap = document.createElement('div');
  root.appendChild(wrap);

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'html') node.innerHTML = attrs[k];
      else if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Minimal, safe markdown: bold, italic, inline code, links, line breaks.
  function renderMarkdown(text) {
    var safe = escapeHtml(text);
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (m, label, url) {
      return '<a href="' + url + '" target="_blank" rel="noopener noreferrer nofollow">' + label + '</a>';
    });
    return safe;
  }

  var launcher, panel, body, input, sendBtn, suggestionsEl, handoffBtn;

  function iconChat() {
    return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
  }
  function iconClose() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  }
  function iconMinus() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>';
  }
  function iconSend() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
  }

  function colors(config) {
    var c = (config && config.appearance) || {};
    return {
      theme: c.theme_color || '#6366f1',
      text: c.text_color || null,
      position: c.position || 'bottom-right',
      font: c.font_family || null,
    };
  }

  function applyTheme(config) {
    var col = colors(config);
    host.style.setProperty('--cp-font', col.font || '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif');
    var left = col.position === 'bottom-left';
    host.setAttribute('data-position', left ? 'left' : 'right');
    return { col: col, left: left };
  }

  function renderMessages() {
    body.innerHTML = '';

    if (STATE.messages.length === 0 && STATE.config) {
      var welcome = STATE.config.chatbot.welcome_message;
      if (welcome) {
        body.appendChild(bubble('bot', welcome));
      }
    }

    STATE.messages.forEach(function (m) {
      body.appendChild(bubble(m.role === 'user' ? 'user' : 'bot', m.content, m.status, m.commerce));
    });

    if (STATE.sending) {
      var typing = el('div', { class: 'cp-typing' }, [
        el('span', { class: 'cp-dot' }),
        el('span', { class: 'cp-dot' }),
        el('span', { class: 'cp-dot' }),
      ]);
      body.appendChild(typing);
    }

    body.scrollTop = body.scrollHeight;
  }

  function bubble(who, text, status, commerce) {
    var cls = 'cp-msg ' + (who === 'user' ? 'cp-user' : 'cp-bot');
    if (status === 'error') cls += ' cp-error';

    // Product cards need the full bubble width; plain text stays narrow.
    if (Array.isArray(commerce) && commerce.some(function (payload) {
      return payload && payload.type === 'show_products';
    })) {
      cls += ' cp-msg--wide';
    }

    var node = el('div', { class: cls });
    node.innerHTML = renderMarkdown(text);
    if (who === 'user') {
      node.style.background = colors(STATE.config).theme;
    }
    if (Array.isArray(commerce) && commerce.length) {
      commerce.forEach(function (payload) {
        var html = commerceHtml(payload);
        if (html) node.appendChild(html);
      });
    }
    return node;
  }

  function money(value) {
    return '৳' + Number(value || 0).toFixed(2);
  }

  function cloneForm(payload) {
    return JSON.parse(JSON.stringify(payload));
  }

  function fieldInput(field, prefill) {
    var type = field.type === 'phone' ? 'tel' : (field.type === 'number' ? 'number' : (field.type === 'email' ? 'email' : 'text'));
    var attrs = {
      class: 'cp-form-input',
      placeholder: field.placeholder || '',
      'aria-label': field.label || field.key,
    };

    if (field.type === 'textarea') {
      attrs.rows = '3';
      var area = el('textarea', attrs);
      area.value = prefill || '';
      return area;
    }

    if (field.type === 'dropdown') {
      var select = el('select', attrs);
      select.appendChild(el('option', { value: '', text: '—' }));
      (field.options || []).forEach(function (option) {
        var opt = el('option', { value: String(option), text: String(option) });
        select.appendChild(opt);
      });
      select.value = prefill == null ? '' : String(prefill);
      return select;
    }

    attrs.type = type;
    if (field.type === 'number') {
      attrs.min = '1';
    }
    var inputEl = el('input', attrs);
    inputEl.value = prefill == null ? '' : String(prefill);
    return inputEl;
  }

  /**
   * Render the configured order form. Works both for a model-triggered
   * show_order_form payload and for the Order button in product cards.
   */
  function orderFormHtml(form) {
    if (!form || !Array.isArray(form.products) || !Array.isArray(form.fields)) return null;

    var root = el('div', { class: 'cp-order-form' });
    var state = {
      items: Array.isArray(form.items) && form.items.length
        ? form.items.map(function (item) {
            return {
              product_id: Number(item.product_id) || 0,
              variant_id: item.variant_id ? Number(item.variant_id) : null,
              quantity: Math.max(1, Math.min(Number(form.max_quantity) || 20, Number(item.quantity) || 1)),
            };
          })
        : [],
      values: form.values || {},
    };

    if (!state.items.length) {
      var firstProduct = form.products.find(function (p) { return p.stock !== 0; });
      state.items.push({
        product_id: firstProduct ? firstProduct.id : 0,
        variant_id: null,
        quantity: 1,
      });
    }

    root.appendChild(el('div', { class: 'cp-form-title', text: form.title || 'Order details' }));
    root.appendChild(el('div', { class: 'cp-form-section', text: (form.item_labels && form.item_labels.product) || 'Products' }));

    var itemsWrap = el('div', { class: 'cp-form-items' });
    root.appendChild(itemsWrap);

    var addBtn = el('button', { type: 'button', class: 'cp-form-add', text: '+ Add another product' });
    addBtn.addEventListener('click', function () {
      if (state.items.length >= (Number(form.max_items) || 10)) return;
      var available = form.products.find(function (p) { return p.stock !== 0; });
      state.items.push({ product_id: available ? available.id : 0, variant_id: null, quantity: 1 });
      renderItems();
    });
    root.appendChild(addBtn);

    function productById(id) {
      return form.products.find(function (p) { return Number(p.id) === Number(id); }) || null;
    }

    function renderItems() {
      itemsWrap.innerHTML = '';

      state.items.forEach(function (item, index) {
        var product = productById(item.product_id);
        var row = el('div', { class: 'cp-form-item' });

        var productField = el('label', { class: 'cp-form-field' });
        productField.appendChild(el('span', { class: 'cp-form-label', text: (form.item_labels && form.item_labels.product) || 'Product' }));

        // A product chosen from the catalog card stays fixed; only its
        // quantity (and variant, when relevant) can be edited.
        var locked = form.lock_product && index === 0 && product;

        if (locked) {
          var code = product.sku ? product.sku : '';
          productField.appendChild(el('span', {
            class: 'cp-form-value',
            text: product.name + (code ? ' (' + code + ')' : '') + ' — ' + money(product.price),
          }));
        } else {
          var productSelect = el('select', { class: 'cp-form-input', 'aria-label': 'Product' });
          productSelect.appendChild(el('option', { value: '', text: 'Select a product' }));
          form.products.forEach(function (p) {
            var label = p.name + (p.sku ? ' (' + p.sku + ')' : '') + ' — ' + money(p.price) + (p.stock === 0 ? ' — out of stock' : '');
            var option = el('option', { value: String(p.id), text: label });
            if (p.stock === 0) option.disabled = true;
            productSelect.appendChild(option);
          });
          productSelect.value = item.product_id ? String(item.product_id) : '';
          productSelect.addEventListener('change', function () {
            item.product_id = Number(productSelect.value) || 0;
            item.variant_id = null;
            renderItems();
          });
          productField.appendChild(productSelect);
        }

        row.appendChild(productField);

        if (product && product.variants && product.variants.length) {
          var variantField = el('label', { class: 'cp-form-field' });
          variantField.appendChild(el('span', { class: 'cp-form-label', text: product.variant_label || 'Variant' }));
          var variantSelect = el('select', { class: 'cp-form-input', 'aria-label': product.variant_label || 'Variant' });
          variantSelect.appendChild(el('option', { value: '', text: 'Select ' + (product.variant_label || 'variant').toLowerCase() }));
          product.variants.forEach(function (v) {
            var variantLabel = v.name + ' — ' + money(v.price) + (v.stock === 0 ? ' — out of stock' : '');
            var option = el('option', { value: String(v.id), text: variantLabel });
            if (v.stock === 0) option.disabled = true;
            variantSelect.appendChild(option);
          });
          variantSelect.value = item.variant_id ? String(item.variant_id) : '';
          variantSelect.addEventListener('change', function () {
            item.variant_id = Number(variantSelect.value) || null;
          });
          variantField.appendChild(variantSelect);
          row.appendChild(variantField);
        }

        var grid = el('div', { class: 'cp-form-grid' });
        var qtyField = el('label', { class: 'cp-form-field' });
        qtyField.appendChild(el('span', { class: 'cp-form-label', text: (form.item_labels && form.item_labels.quantity) || 'Quantity' }));
        var qtyInput = el('input', {
          type: 'number',
          min: '1',
          max: String(Number(form.max_quantity) || 20),
          class: 'cp-form-input',
          value: String(item.quantity),
          'aria-label': 'Quantity',
        });
        qtyInput.addEventListener('input', function () {
          item.quantity = Math.max(1, Number(qtyInput.value) || 1);
        });
        qtyField.appendChild(qtyInput);
        grid.appendChild(qtyField);

        if (state.items.length > 1 && !(form.lock_product && index === 0)) {
          var removeBtn = el('button', { type: 'button', class: 'cp-form-remove', text: 'Remove' });
          removeBtn.addEventListener('click', function () {
            state.items.splice(index, 1);
            renderItems();
          });
          grid.appendChild(removeBtn);
        }

        row.appendChild(grid);
        itemsWrap.appendChild(row);
      });
    }

    renderItems();

    root.appendChild(el('div', { class: 'cp-form-section', text: 'Your details' }));

    var fieldsWrap = el('div', { class: 'cp-form-fields' });
    var fieldControls = {};

    form.fields.forEach(function (field) {
      var wrap = el('label', { class: 'cp-form-field' });
      wrap.appendChild(el('span', { class: 'cp-form-label', text: field.label + (field.required ? ' *' : '') }));
      var control = fieldInput(field, state.values[field.key]);
      wrap.appendChild(control);
      var error = el('span', { class: 'cp-form-error' });
      wrap.appendChild(error);
      fieldsWrap.appendChild(wrap);
      fieldControls[field.key] = { wrap: wrap, error: error, control: control, field: field };
    });

    root.appendChild(fieldsWrap);

    var generalError = el('div', { class: 'cp-form-error' });
    root.appendChild(generalError);

    var actions = el('div', { class: 'cp-form-actions' });
    var submitBtn = el('button', { type: 'button', class: 'cp-form-btn', text: form.submit_label || 'Review order' });
    actions.appendChild(submitBtn);
    root.appendChild(actions);

    function clearErrors() {
      generalError.textContent = '';
      Object.keys(fieldControls).forEach(function (key) {
        fieldControls[key].wrap.classList.remove('cp-invalid');
        fieldControls[key].error.textContent = '';
      });
    }

    function showErrors(details, fallback) {
      var applied = false;
      Object.keys(details || {}).forEach(function (key) {
        if (fieldControls[key]) {
          fieldControls[key].wrap.classList.add('cp-invalid');
          fieldControls[key].error.textContent = details[key];
          applied = true;
        }
      });
      generalError.textContent = applied ? '' : (fallback || 'Please check the highlighted fields.');
    }

    submitBtn.addEventListener('click', function () {
      if (submitBtn.disabled) return;
      clearErrors();

      var errors = {};

      state.items.forEach(function (item) {
        var product = productById(item.product_id);
        if (!product) {
          errors.items = 'Please select a product.';
          return;
        }
        if (product.variants && product.variants.length && !item.variant_id) {
          errors.items = 'Please select a variant.';
        }
      });

      if (!state.items.length) {
        errors.items = 'Please add at least one product.';
      }

      form.fields.forEach(function (field) {
        var control = fieldControls[field.key].control;
        var value = (control.value || '').trim();
        if (field.required && value === '') {
          errors[field.key] = field.label + ' is required.';
        }
      });

      if (Object.keys(errors).length) {
        showErrors(errors, 'Please complete the required details.');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting…';

      ensureConversation().then(function (ready) {
        if (!ready) {
          submitBtn.disabled = false;
          submitBtn.textContent = form.submit_label || 'Review order';
          generalError.textContent = 'Unable to start a conversation. Please try again.';
          return;
        }

        var values = {};
        form.fields.forEach(function (field) {
          values[field.key] = (fieldControls[field.key].control.value || '').trim();
        });

        api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/orders/prepare', {
          method: 'POST',
          body: JSON.stringify({
            conversation_id: STATE.conversationId,
            visitor_token: STATE.visitorToken,
            items: state.items,
            fields: values,
          }),
        }).then(function (res) {
          if (res.ok && res.body.data && Array.isArray(res.body.data.commerce)) {
            form.submitted = true;
            STATE.messages.push({ role: 'user', content: 'Order details submitted.' });
            STATE.messages.push({
              role: 'assistant',
              content: res.body.data.reply || '',
              commerce: res.body.data.commerce,
            });
            renderMessages();
            persist();
            return;
          }

          submitBtn.disabled = false;
          submitBtn.textContent = form.submit_label || 'Review order';
          var error = (res.body && res.body.error) || {};
          showErrors(error.details, error.message || 'The order could not be prepared. Please try again.');
        }).catch(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = form.submit_label || 'Review order';
          generalError.textContent = 'Network error. Please try again.';
        });
      });
    });

    return root;
  }

  function confirmOrder(button, payload, note) {
    if (button.disabled) return;

    var buttons = note.querySelectorAll('button');
    buttons.forEach(function (btn) { btn.disabled = true; });
    button.textContent = 'Placing order…';

    ensureConversation().then(function (ready) {
      if (!ready) {
        buttons.forEach(function (btn) { btn.disabled = false; });
        button.textContent = 'Confirm order';
        return;
      }

      api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/orders/confirm', {
        method: 'POST',
        body: JSON.stringify({
          conversation_id: STATE.conversationId,
          visitor_token: STATE.visitorToken,
        }),
      }).then(function (res) {
        if (res.ok && res.body.data && Array.isArray(res.body.data.commerce)) {
          payload.order.confirmed = true;
          STATE.messages.push({ role: 'user', content: 'Order confirmed.' });
          STATE.messages.push({
            role: 'assistant',
            content: res.body.data.reply || '',
            commerce: res.body.data.commerce,
          });
          renderMessages();
          persist();
          return;
        }

        buttons.forEach(function (btn) { btn.disabled = false; });
        button.textContent = 'Confirm order';
        var error = (res.body && res.body.error) || {};
        var errorNode = note.querySelector('.cp-form-error');
        if (errorNode) errorNode.textContent = error.message || 'The order could not be confirmed.';
      }).catch(function () {
        buttons.forEach(function (btn) { btn.disabled = false; });
        button.textContent = 'Confirm order';
        var errorNode = note.querySelector('.cp-form-error');
        if (errorNode) errorNode.textContent = 'Network error. Please try again.';
      });
    });
  }

  // Commerce payloads from the AI agent: product cards, order form, order receipt, lead note.
  function commerceHtml(payload) {
    if (!payload || !payload.type) return null;
    var theme = colors(STATE.config).theme;

    if (payload.type === 'show_products' && Array.isArray(payload.products)) {
      // Rendered by the shared commerce module so the dashboard tester and
      // the live widget produce identical cards and gallery behaviour.
      return window.ChatOrielCommerce.productsNode(payload.products, {
        mount: root,
        onOrder: function (product, variantId) {
          // Prefer the configured form so the visitor fills everything at once.
          if (STATE.config && STATE.config.order_form) {
            var form = cloneForm(STATE.config.order_form);
            form.form.items = [{ product_id: product.id, variant_id: variantId, quantity: 1 }];
            form.form.lock_product = true;
            STATE.messages.push({
              role: 'assistant',
              content: 'Please complete your order details.',
              commerce: [form],
            });
            renderMessages();
            persist();
            return;
          }

          // Fallback for older servers: fill the composer as before.
          var code = product.code || ('#' + product.id);
          var msg = 'I want to order product ' + code + (product.code ? ' (#' + product.id + ')' : '');
          if (variantId) msg += ' (variant ' + variantId + ')';
          input.value = msg;
          if (sendBtn) sendBtn.focus();
        },
      });
    }

    if (payload.type === 'order_form' && payload.form) {
      if (payload.form.submitted) {
        return el('div', { class: 'cp-form-done', text: 'Order details submitted.' });
      }
      return orderFormHtml(payload.form);
    }

    if (payload.type === 'order_summary' && payload.order) {
      var draft = el('div', { class: 'cp-commerce-note' });
      var lines = Array.isArray(payload.order.summary) ? payload.order.summary : [];
      draft.innerHTML = '<strong>🧾 Please confirm your order</strong><br>' +
        lines.map(function (line) { return escapeHtml(String(line)); }).join('<br>');
      draft.style.borderColor = theme;

      if (payload.order.confirmed) {
        draft.appendChild(el('div', { class: 'cp-form-done', text: 'Order confirmed.' }));
        return draft;
      }

      if (payload.order.edited) {
        draft.appendChild(el('div', { class: 'cp-form-label', text: 'This summary was edited — confirm the latest one.' }));
        return draft;
      }

      if (Array.isArray(payload.order.items) && payload.order.form_values) {
        var summaryActions = el('div', { class: 'cp-form-actions' });
        var editBtn = el('button', {
          type: 'button',
          class: 'cp-form-btn cp-secondary',
          text: 'Edit details',
        });
        var confirmBtn = el('button', {
          type: 'button',
          class: 'cp-form-btn',
          text: 'Confirm order',
        });

        editBtn.addEventListener('click', function () {
          if (!STATE.config || !STATE.config.order_form) return;
          var form = cloneForm(STATE.config.order_form);
          form.form.items = payload.order.items;
          form.form.values = payload.order.form_values;
          payload.order.edited = true;
          STATE.messages.push({
            role: 'assistant',
            content: 'Please update your order details.',
            commerce: [form],
          });
          renderMessages();
          persist();
        });

        confirmBtn.addEventListener('click', function () {
          confirmOrder(confirmBtn, payload, draft);
        });

        summaryActions.appendChild(editBtn);
        summaryActions.appendChild(confirmBtn);
        draft.appendChild(summaryActions);
        draft.appendChild(el('div', { class: 'cp-form-error' }));
      } else {
        draft.appendChild(el('div', { class: 'cp-form-label', text: 'Reply “yes” to confirm.' }));
      }

      return draft;
    }

    if (payload.type === 'order_placed' && payload.order) {
      var receipt = el('div', { class: 'cp-commerce-note' });
      receipt.innerHTML = '<strong>✅ Order ' + escapeHtml(payload.order.number) + ' placed</strong><br>' +
        'Total: ৳' + Number(payload.order.total).toFixed(2) + ' — we will contact you shortly.';
      receipt.style.borderColor = theme;
      return receipt;
    }

    if (payload.type === 'lead_captured') {
      var note = el('div', { class: 'cp-commerce-note' });
      note.innerHTML = '<strong>✓ Your details were saved.</strong> Our team will follow up soon.';
      note.style.borderColor = theme;
      return note;
    }

    return null;
  }

  function renderSuggestions() {
    if (!suggestionsEl) return;
    suggestionsEl.innerHTML = '';
    if (!STATE.config || STATE.messages.length > 0) return;
    var qs = STATE.config.chatbot.suggested_questions || [];
    if (!qs.length) return;
    qs.forEach(function (q) {
      suggestionsEl.appendChild(el('button', {
        class: 'cp-chip',
        type: 'button',
        text: q,
        onclick: function () { send(q); },
      }));
    });
  }

  function build() {
    var config = STATE.config;
    var theme = colors(config);
    var left = theme.position === 'bottom-left';

    launcher = el('button', {
      class: 'cp-launcher' + (left ? ' cp-left' : ''),
      'aria-label': 'Open chat',
      type: 'button',
      html: iconChat(),
      onclick: toggle,
    });
    launcher.style.background = theme.theme;

    panel = el('div', {
      class: 'cp-panel' + (left ? ' cp-left' : ''),
      role: 'dialog',
      'aria-label': config.chatbot.name || 'Chat',
    });

    var header = el('div', { class: 'cp-header' });
    header.style.background = theme.theme;
    header.appendChild(el('div', { class: 'cp-avatar', text: (config.chatbot.name || 'A').charAt(0).toUpperCase() }));
    var headText = el('div');
    headText.appendChild(el('div', { class: 'cp-title', text: config.chatbot.name || 'Assistant' }));
    if (config.chatbot.subtitle) {
      headText.appendChild(el('div', { class: 'cp-subtitle', text: config.chatbot.subtitle }));
    }
    header.appendChild(headText);
    var actions = el('div', { class: 'cp-actions' });
    actions.appendChild(el('button', { class: 'cp-btn', type: 'button', 'aria-label': 'Minimize', html: iconMinus(), onclick: toggle }));
    actions.appendChild(el('button', { class: 'cp-btn', type: 'button', 'aria-label': 'Close', html: iconClose(), onclick: toggle }));
    header.appendChild(actions);

    body = el('div', { class: 'cp-body' });
    suggestionsEl = el('div', { class: 'cp-suggestions' });

    var footer = el('div', { class: 'cp-footer' });
    var row = el('div', { class: 'cp-inputrow' });
    input = el('textarea', {
      class: 'cp-input',
      rows: '1',
      placeholder: 'Type your message...',
      'aria-label': 'Message',
      onkeydown: function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          send(input.value);
        }
      },
    });
    sendBtn = el('button', {
      class: 'cp-send',
      type: 'button',
      'aria-label': 'Send message',
      html: iconSend(),
      onclick: function () { send(input.value); },
    });
    sendBtn.style.background = theme.theme;
    row.appendChild(input);
    row.appendChild(sendBtn);
    footer.appendChild(row);

    if (config.chatbot.human_handoff_enabled) {
      handoffBtn = el('button', {
        class: 'cp-handoff',
        type: 'button',
        text: 'Talk to a human',
        onclick: requestHandoff,
      });
      footer.appendChild(handoffBtn);
    }

    if (config.chatbot.show_branding !== false) {
      var brandingName = config.branding_name || 'AI';
      footer.appendChild(el('div', { class: 'cp-branding', html: 'Powered by <a href="' + baseUrl + '" target="_blank" rel="noopener">' + brandingName + '</a>' }));
    }

    panel.appendChild(header);
    panel.appendChild(body);
    panel.appendChild(suggestionsEl);
    panel.appendChild(footer);

    wrap.appendChild(panel);
    wrap.appendChild(launcher);

    renderMessages();
    renderSuggestions();
  }

  function toggle() {
    STATE.open = !STATE.open;
    panel.classList.toggle('cp-open', STATE.open);
    launcher.setAttribute('aria-label', STATE.open ? 'Close chat' : 'Open chat');
    if (STATE.open) {
      setTimeout(function () { input && input.focus(); }, 60);
      if (!STATE.conversationId && STATE.messages.length === 0) {
        ensureConversation();
      }
    }
  }

  function ensureConversation() {
    if (STATE.conversationId) return Promise.resolve(true);
    return api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/conversations', {
      method: 'POST',
      body: JSON.stringify({ session_token: STATE.sessionToken }),
    })
      .then(function (res) {
        if (res.ok && res.body.data) {
          STATE.conversationId = res.body.data.conversation_id;
          STATE.visitorToken = res.body.data.visitor_token;
          if (res.body.data.welcome_message && STATE.config) {
            STATE.config.chatbot.welcome_message = res.body.data.welcome_message;
          }
          persist();
          return true;
        }
        pushError('Unable to start a conversation. Please try again later.');
        return false;
      })
      .catch(function () {
        pushError('Network error. Please check your connection.');
        return false;
      });
  }

  // Create/resume the widget session; adopts any still-open conversation so
  // history survives reloads, tabs and (within the session TTL) browsers.
  function ensureSession() {
    return api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/session', {
      method: 'POST',
      body: JSON.stringify({ session_token: STATE.sessionToken }),
    }).then(function (res) {
      if (res.ok && res.body.data && res.body.data.session) {
        STATE.sessionToken = res.body.data.session.token;
        var convo = res.body.data.conversation;
        if (convo && !STATE.conversationId) {
          STATE.conversationId = convo.id;
          STATE.visitorToken = convo.visitor_token;
          return loadHistory();
        }
        persist();
      }
      return true;
    }).catch(function () {
      return false; // Session layer is additive; chat must keep working.
    });
  }

  function loadHistory() {
    if (!STATE.conversationId || !STATE.visitorToken) return Promise.resolve(false);
    return api(
      '/api/v1/widget/' + encodeURIComponent(widgetId) + '/messages'
      + '?conversation_id=' + encodeURIComponent(STATE.conversationId),
      { headers: { 'X-Visitor-Token': STATE.visitorToken } }
    ).then(function (res) {
      if (res.ok && res.body.data && res.body.data.messages) {
        STATE.messages = res.body.data.messages.map(function (m) {
          return { role: m.role, content: m.content, status: m.status, commerce: Array.isArray(m.commerce) ? m.commerce : [] };
        });
        renderMessages();
        persist();
        return true;
      }
      return false;
    }).catch(function () { return false; });
  }

  function pushError(text) {
    STATE.messages.push({ role: 'assistant', content: text, status: 'error' });
    renderMessages();
    persist();
  }

  function send(text) {
    text = (text || '').trim();
    if (!text || STATE.sending) return;

    STATE.messages.push({ role: 'user', content: text });
    persist();
    input.value = '';
    STATE.sending = true;
    renderMessages();
    renderSuggestions();

    ensureConversation().then(function (ready) {
      if (!ready) {
        STATE.sending = false;
        renderMessages();
        return;
      }
      var idempotencyKey = 'idem-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
      var wantsStream = STATE.config && STATE.config.chatbot && STATE.config.chatbot.streaming_enabled;
      var payload = {
        conversation_id: STATE.conversationId,
        visitor_token: STATE.visitorToken,
        message: text,
        idempotency_key: idempotencyKey,
      };

      if (wantsStream && typeof ReadableStream !== 'undefined') {
        streamRequest(payload, text);
      } else {
        jsonRequest(payload, text);
      }
    });
  }

  function requestHandoff() {
    if (STATE.sending) return;
    STATE.sending = true;
    if (handoffBtn) {
      handoffBtn.disabled = true;
      handoffBtn.textContent = 'Requesting…';
    }

    ensureConversation().then(function (ready) {
      if (!ready) {
        STATE.sending = false;
        resetHandoffBtn();
        return;
      }

      api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/handoff', {
        method: 'POST',
        body: JSON.stringify({
          conversation_id: STATE.conversationId,
          visitor_token: STATE.visitorToken,
        }),
      }).then(function (res) {
        STATE.sending = false;
        resetHandoffBtn();
        var message = 'Thanks — a member of our team will reach out to you shortly.';
        if (res.ok && res.body.data && res.body.data.handoff && res.body.data.handoff.message) {
          message = res.body.data.handoff.message;
        } else if (res.body && res.body.error && res.body.error.message) {
          message = res.body.error.message;
        }
        STATE.messages.push({ role: 'assistant', content: message });
        renderMessages();
        persist();
      }).catch(function () {
        STATE.sending = false;
        resetHandoffBtn();
        pushError('Network error. Please try again.');
      });
    });
  }

  function resetHandoffBtn() {
    if (handoffBtn) {
      handoffBtn.disabled = false;
      handoffBtn.textContent = 'Talk to a human';
    }
  }

  function jsonRequest(payload, text) {
    api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then(function (res) {
      STATE.sending = false;
      if (res.ok && res.body.data && res.body.data.reply) {
        STATE.messages.push({ role: 'assistant', content: res.body.data.reply, commerce: (res.body.data.commerce || []) });
      } else if (res.body && res.body.error) {
        var reply = res.body.error.reply || res.body.error.message || 'Something went wrong.';
        STATE.messages.push({ role: 'assistant', content: reply, status: 'error' });
        STATE.lastFailed = text;
      } else {
        STATE.messages.push({ role: 'assistant', content: 'Something went wrong. Please try again.', status: 'error' });
        STATE.lastFailed = text;
      }
      renderMessages();
      persist();
    }).catch(function () {
      STATE.sending = false;
      STATE.messages.push({ role: 'assistant', content: 'Network error. Please retry.', status: 'error' });
      STATE.lastFailed = text;
      renderMessages();
    });
  }

  function streamRequest(payload, text) {
    var placeholder = { role: 'assistant', content: '' };
    STATE.messages.push(placeholder);

    fetch(baseUrl.replace(/\/$/, '') + '/api/v1/widget/' + encodeURIComponent(widgetId) + '/messages/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'text/event-stream' },
      body: JSON.stringify(payload),
    }).then(function (res) {
      if (!res.ok || !res.body) {
        throw new Error('Stream unavailable');
      }

      var reader = res.body.getReader();
      var decoder = new TextDecoder();
      var buffer = '';

      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) {
            STATE.sending = false;
            if (placeholder.content === '') {
              placeholder.content = 'Something went wrong. Please try again.';
              placeholder.status = 'error';
              STATE.lastFailed = text;
            }
            renderMessages();
            persist();
            return;
          }

          buffer += decoder.decode(chunk.value, { stream: true });
          var lines = buffer.split('\n');
          buffer = lines.pop();

          var event = null;
          lines.forEach(function (line) {
            line = line.trim();
            if (line.indexOf('event:') === 0) {
              event = line.slice(6).trim();
            } else if (line.indexOf('data:') === 0) {
              var raw = line.slice(5).trim();
              var data = {};
              try { data = JSON.parse(raw); } catch (e) { data = {}; }
              if (event === 'delta' && data.text) {
                placeholder.content += data.text;
                renderMessages();
              } else if (event === 'done' && Array.isArray(data.commerce) && data.commerce.length) {
                placeholder.commerce = data.commerce;
                renderMessages();
                persist();
              } else if (event === 'error') {
                placeholder.content = placeholder.content || (data.message || 'Something went wrong.');
                placeholder.status = 'error';
                STATE.lastFailed = text;
              }
            }
          });

          return pump();
        });
      }

      return pump();
    }).catch(function () {
      // Fall back to the non-streaming endpoint on any stream failure.
      STATE.messages.pop();
      renderMessages();
      jsonRequest(payload, text);
    });
  }

  function init() {
    api('/api/v1/widget/' + encodeURIComponent(widgetId) + '/config')
      .then(function (res) {
        if (res.ok && res.body.data) {
          STATE.config = res.body.data;
          build();
          ensureSession();
        } else {
          // Degrade gracefully: do not break the host page.
          console.warn('[ChatOriel] Widget unavailable:', res.body && res.body.error && res.body.error.message);
        }
      })
      .catch(function (e) {
        console.warn('[ChatOriel] Failed to initialise:', e && e.message);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
