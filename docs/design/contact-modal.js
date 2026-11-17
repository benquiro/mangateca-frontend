/* Contact modal (visual prototype only).
 * Same form as /contact (13-contacto.html), opened where the context is already known:
 * the order detail (subject ORDER + orderId) and the product page (subject PRODUCT + productId).
 * Usage: ContactModal.open({ kind: 'order' | 'product', label, coverHtml?, account? })
 * In the prototype, ?contact=error makes sending fail. */
(() => {
  const MAX = 2000;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FAIL = new URLSearchParams(location.search).get('contact') === 'error';

  const css = `
    dialog.cm { margin: auto; width: min(32rem, calc(100% - 2rem)); max-height: calc(100dvh - 2rem); border-radius: 1rem; background: var(--card); color: var(--foreground); padding: 1.75rem; box-shadow: var(--shadow-lift); }
    dialog.cm::backdrop { background: oklch(0.18 0.01 170 / 0.4); }
    .cm-label { display: block; font-size: 0.8125rem; font-weight: 600; margin-bottom: 0.375rem; }
    .cm-field { width: 100%; height: 2.5rem; border: 1px solid var(--input); border-radius: calc(var(--radius) - 2px); background: var(--background); padding-inline: 0.75rem; font-size: 0.875rem; transition: box-shadow 150ms, border-color 150ms; }
    .cm-field::placeholder { color: var(--muted-foreground); }
    .cm-field:focus-visible { outline: none; box-shadow: 0 0 0 4px color-mix(in oklab, var(--foreground) 10%, transparent); }
    .cm-field[aria-invalid="true"] { border-color: var(--destructive); }
    textarea.cm-field { height: auto; min-height: 8rem; padding-block: 0.625rem; line-height: 1.6; resize: vertical; }
    .cm-hint { margin-top: 0.375rem; font-size: 0.75rem; color: var(--muted-foreground); }
    .cm-error { margin-top: 0.375rem; font-size: 0.75rem; font-weight: 600; color: var(--destructive); }
    @media (prefers-reduced-motion: no-preference) {
      dialog.cm[open] { animation: cm-in 200ms var(--ease-out-soft); }
      .cm-enter { animation: cm-up 300ms var(--ease-out-soft); }
      @keyframes cm-in { from { opacity: 0; scale: 0.96; } }
      @keyframes cm-up { from { opacity: 0; translate: 0 8px; } }
    }`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const dlg = document.createElement('dialog');
  dlg.className = 'cm';
  dlg.setAttribute('aria-labelledby', 'cm-title');
  document.body.append(dlg);

  const orderIcon = `<svg class="icon size-5" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>`;
  const alertIcon = `<svg class="icon mt-px size-4" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>`;
  let opts = null;

  const dirty = () => {
    const m = dlg.querySelector('#cm-message');
    return !!m && m.value.trim() !== '';
  };

  function formView() {
    const { kind, label, coverHtml, account } = opts;
    const thumb = kind === 'product' && coverHtml
      ? `<div class="w-10 shrink-0">${coverHtml}</div>`
      : `<span class="grid size-10 shrink-0 place-content-center rounded-lg bg-accent text-brand-ink">${orderIcon}</span>`;
    return `<form id="cm-form" class="cm-enter" novalidate>
      <div class="flex items-center gap-4">
        ${thumb}
        <div class="min-w-0">
          <h2 id="cm-title" class="text-lg font-bold">Escríbenos</h2>
          <p class="truncate text-sm text-muted-foreground">${kind === 'order' ? 'Sobre el ' : 'Sobre '}<span class="font-semibold text-foreground">${esc(label)}</span></p>
        </div>
      </div>
      <div id="cm-alert"></div>
      ${account ? '' : `<div class="mt-6 grid grid-cols-2 gap-4">
        <div><label class="cm-label" for="cm-name">Nombre</label><input class="cm-field" id="cm-name" autocomplete="name"></div>
        <div><label class="cm-label" for="cm-email">Correo</label><input class="cm-field" id="cm-email" type="email" autocomplete="email" aria-describedby="cm-email-hint"><p class="cm-hint" id="cm-email-hint">Aquí te llegará la respuesta.</p></div>
      </div>`}
      <div class="${account ? 'mt-6' : 'mt-5'}">
        <div class="flex items-baseline justify-between gap-4">
          <label class="cm-label" for="cm-message">Mensaje</label>
          <span id="cm-count" class="text-xs tabular-nums text-muted-foreground">0 / ${MAX.toLocaleString('es-CL')}</span>
        </div>
        <textarea class="cm-field" id="cm-message" rows="5" maxlength="${MAX}" placeholder="${kind === 'order' ? 'Cuéntanos qué pasó con tu pedido.' : '¿Qué quieres saber de este producto?'}"></textarea>
        ${account ? `<p class="cm-hint">Te responderemos a <span class="font-semibold text-foreground">${esc(account.email)}</span>.</p>` : ''}
      </div>
      <div id="cm-actions" class="mt-6 flex items-center justify-end gap-3">
        <button type="button" class="btn btn-outline" data-cm="close">Cancelar</button>
        <button type="submit" class="btn btn-primary" id="cm-send">Enviar mensaje</button>
      </div>
    </form>`;
  }

  const actions = () => `<button type="button" class="btn btn-outline" data-cm="close">Cancelar</button>
        <button type="submit" class="btn btn-primary" id="cm-send">Enviar mensaje</button>`;
  const discardActions = () => `<p class="me-auto text-sm font-semibold" role="alert">¿Descartar tu mensaje?</p>
        <button type="button" class="btn btn-outline" data-cm="keep">Seguir escribiendo</button>
        <button type="button" class="btn bg-[oklch(0.55_0.2_27)] text-white hover:bg-[oklch(0.5_0.2_27)]" data-cm="discard">Descartar</button>`;

  function sentView(email) {
    return `<div class="cm-enter py-2 text-center">
      <span class="mx-auto grid size-12 place-content-center rounded-full bg-primary text-primary-foreground"><svg class="icon size-6" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>
      <h2 id="cm-title" tabindex="-1" class="mt-5 text-lg font-bold outline-none">Recibimos tu mensaje</h2>
      <p class="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground text-pretty">Te responderemos a <span class="font-semibold text-foreground">${esc(email)}</span>. Si no ves nuestra respuesta, revisa la carpeta de spam.</p>
      <button type="button" class="btn btn-outline mt-6 px-6" data-cm="discard">Cerrar</button>
    </div>`;
  }

  function askDiscard() {
    const bar = dlg.querySelector('#cm-actions');
    bar.innerHTML = discardActions();
    bar.querySelector('[data-cm="keep"]').focus();
  }
  function keepWriting() {
    dlg.querySelector('#cm-actions').innerHTML = actions();
    dlg.querySelector('#cm-message').focus();
  }
  function requestClose() { dirty() ? askDiscard() : dlg.close(); }

  // Esc never throws away a written message: it asks first.
  dlg.addEventListener('cancel', (e) => { if (dirty()) { e.preventDefault(); askDiscard(); } });
  dlg.addEventListener('close', () => { dlg.innerHTML = ''; opts?.trigger?.focus(); });
  dlg.addEventListener('click', (e) => {
    const a = e.target.closest('[data-cm]')?.dataset.cm;
    if (a === 'close') requestClose();
    else if (a === 'keep') keepWriting();
    else if (a === 'discard') dlg.close();
  });
  dlg.addEventListener('input', (e) => {
    if (e.target.id === 'cm-message') dlg.querySelector('#cm-count').textContent = `${e.target.value.length.toLocaleString('es-CL')} / ${MAX.toLocaleString('es-CL')}`;
    if (e.target.matches('.cm-field')) clearError(e.target);
  });

  function setError(el, text) {
    el.setAttribute('aria-invalid', 'true');
    let p = dlg.querySelector(`#${el.id}-error`);
    if (!p) { p = document.createElement('p'); p.className = 'cm-error'; p.id = `${el.id}-error`; (el.nextElementSibling?.classList.contains('cm-hint') ? el.nextElementSibling : el).insertAdjacentElement('afterend', p); }
    p.textContent = text;
    el.setAttribute('aria-describedby', [p.id, el.id === 'cm-email' ? 'cm-email-hint' : ''].join(' ').trim());
  }
  function clearError(el) {
    el.removeAttribute('aria-invalid');
    dlg.querySelector(`#${el.id}-error`)?.remove();
    el.id === 'cm-email' ? el.setAttribute('aria-describedby', 'cm-email-hint') : el.removeAttribute('aria-describedby');
  }

  dlg.addEventListener('submit', (e) => {
    e.preventDefault();
    const $ = (id) => dlg.querySelector(`#${id}`);
    $('cm-alert').innerHTML = '';
    const checks = [
      [$('cm-name'), (el) => !el.value.trim(), 'Escribe tu nombre.'],
      [$('cm-email'), (el) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()), 'Escribe un correo válido, por ejemplo nombre@correo.cl.'],
      [$('cm-message'), (el) => !el.value.trim(), 'Escribe tu mensaje.'],
    ].filter(([el]) => el);
    let first = null;
    checks.forEach(([el, bad, text]) => { if (bad(el)) { setError(el, text); first ??= el; } else clearError(el); });
    if (first) { first.focus(); return; }

    const btn = $('cm-send');
    btn.disabled = true; btn.textContent = 'Enviando…';
    setTimeout(() => {
      if (FAIL) {
        btn.disabled = false; btn.textContent = 'Enviar mensaje';
        $('cm-alert').innerHTML = `<div role="alert" class="cm-enter mt-5 flex gap-2.5 rounded-lg bg-[oklch(0.97_0.02_27)] p-3 text-[0.8125rem] text-[oklch(0.45_0.17_27)]">${alertIcon}<p class="text-pretty">No pudimos enviar tu mensaje. Lo que escribiste sigue aquí: inténtalo otra vez en unos minutos.</p></div>`;
        return;
      }
      dlg.innerHTML = sentView(opts.account ? opts.account.email : $('cm-email').value.trim());
      dlg.querySelector('#cm-title').focus();
    }, 900);
  });

  window.ContactModal = {
    open(o) {
      opts = { ...o, trigger: document.activeElement };
      dlg.innerHTML = formView();
      dlg.showModal();
      dlg.querySelector(o.account ? '#cm-message' : '#cm-name').focus();
    },
  };
})();
