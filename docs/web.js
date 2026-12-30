// La ventana de la app, dibujada en pequeño. Lo que hace es un ejemplo: aquí no se copia nada.
{
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];

  const icon = (name, more = '') => `<svg class="i ${more}" aria-hidden="true"><use href="#i-${name}" /></svg>`;
  const mark = $('.top .mark').outerHTML;
  const money = (amount) => `$${amount.toFixed(2).replace('.', ',')}`;
  const size = (gb) => `${gb.toFixed(1).replace('.0', '').replace('.', ',')} GB`;
  const clamp = (value) => Math.max(0, Math.min(1, value));

  /** Solo se escribe lo que cambia. */
  const write = (node, text) => {
    if (node.textContent !== text) {
      node.textContent = text;
    }
  };

  // ─── El reloj: uno para toda la página, y solo corre lo que se ve ───

  const running = new Set();
  let last = 0;

  const beat = (now) => {
    const seconds = Math.min(0.1, (now - last) / 1000);
    last = now;
    running.forEach((one) => one.tick(seconds));

    if (running.size > 0) {
      requestAnimationFrame(beat);
    }
  };

  const wake = (one) => {
    if (running.size === 0) {
      requestAnimationFrame((now) => {
        last = now;
        beat(now);
      });
    }

    running.add(one);
  };

  /** `one.tick(segundos)` corre mientras `node` está a la vista. */
  const play = (node, one) => new IntersectionObserver(([{ isIntersecting }]) => (isIntersecting ? wake(one) : running.delete(one))).observe(node);

  // ─── La ventana ───

  const MENU = ['layout-dashboard', 'copy', 'folder-tree', 'clapperboard', 'wallet', 'contact-round', 'chart-column', 'shield-alert', 'users'];

  function openWindow(stage, { isWhole = true } = {}) {
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="app ${isWhole ? '' : 'bare'}">
        <div class="app-title">${mark}<b>Xpress Suite Pro</b><span class="app-buttons"><i></i><i></i><i></i></span></div>
        ${isWhole ? `<div class="app-menu"><i class="pill"></i>${MENU.map((name) => `<span data-icon="${name}">${icon(name)}</span>`).join('')}</div>` : ''}
        <div class="app-body"></div>
      </div>`,
    );
    return $('.app', stage);
  }

  /** El fondo de lo elegido en una barra: es uno solo, y va de un sitio a otro. */
  const slide = (list, item) => {
    const pill = $('.pill', list);
    pill.style.width = `${item.offsetWidth}px`;
    pill.style.height = `${item.offsetHeight}px`;
    pill.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
  };

  /** Sin nombre se queda donde estaba: es la escena del celular, que no tiene barra. */
  const goTo = (app, name) => {
    if (name) {
      $$('.app-menu span', app).forEach((one) => one.classList.toggle('on', one.dataset.icon === name));
      slide($('.app-menu', app), $('.app-menu .on', app));
    }
  };

  // ─── Un dispositivo en la lista de Copiar ───

  const STATE = { idle: 'Conectada', copy: '', off: 'Desconectada: sigue sola al volver', done: 'Terminado' };

  function device({ name, kind = 'memory', client = '', files, price, title }) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `${icon(kind, 'row-icon')}
      <div class="row-name"><p><b>${name}</b>${client && `<span>${icon('user')}${client}</span>`}</p><small></small></div>
      <div class="row-price"><b>${money(price)}</b><small></small></div>
      <div class="row-run"><p><span></span><b></b></p><div class="bar"><i></i></div></div>`;
    const [what, due] = $$('small', row);
    const [left, percent] = $$('.row-run span, .row-run b', row);
    const bar = $('.bar i', row);
    const one = { row, files, price, done: 0, state: 'idle', isPaid: false };

    one.draw = () => {
      const part = one.done / files;
      const file = Math.min(files, Math.floor(one.done) + 1);
      const seconds = Math.ceil((files - one.done) * 12);
      row.dataset.state = one.state;
      row.dataset.paid = one.isPaid;
      bar.style.transform = `scaleX(${part})`;
      write(percent, one.state === 'idle' ? '' : `${Math.floor(part * 100)}%`);
      write(left, one.state === 'copy' ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : '');
      write(
        what,
        one.state === 'copy'
          ? `${size(one.done / 2)} de ${size(files / 2)}   ${title} 1x${String(file).padStart(2, '0')}`
          : one.state === 'done'
            ? `${size(files / 2)}   ${files} archivos   ${STATE.done}`
            : STATE[one.state],
      );
      write(due, one.state === 'idle' ? '' : one.isPaid ? 'Cobrado' : 'Por cobrar');
    };

    one.copy = (count) => {
      one.done = Math.min(files, one.done + count);
      one.state = one.done === files ? 'done' : 'copy';
      one.draw();
    };

    one.draw();
    return one;
  }

  const COMERS = [
    { name: 'KINGSTON 32', client: 'Marta', files: 12, price: 24, title: 'Valle de sal' },
    { name: 'LEXAR 32', client: 'Marta', files: 10, price: 20, title: 'Norte' },
    { name: 'DISCO_1TB', kind: 'hard-drive', client: 'Pedro', files: 24, price: 48, title: 'Doble fondo' },
    { name: 'SANDISK 64', client: 'Yoel', files: 16, price: 32, title: 'Cuatro esquinas' },
    { name: 'Samsung A14', kind: 'smartphone', files: 8, price: 16, title: 'Norte' },
  ];
  const MORE = [
    { name: 'TU MEMORIA', files: 10, price: 20, title: 'Norte' },
    { name: 'ADATA 16', files: 8, price: 16, title: 'Valle de sal' },
    { name: 'HP 128', files: 14, price: 28, title: 'Doble fondo' },
  ];

  const listOf = (app) => {
    $('.app-body', app).insertAdjacentHTML(
      'beforeend',
      `<div class="view"><div class="reader">${icon('eye')}<b>Catálogo</b><span></span></div><div class="rows"></div></div>`,
    );
    return $('.view:last-child', app);
  };

  const enter = (rows, one) => {
    one.row.classList.add('new');
    rows.append(one.row);
    one.row.offsetHeight; // para que la entrada se vea desde el principio
    one.row.classList.remove('new');
  };

  // ─── La portada: el titular se llena con lo que va pasando en la ventana ───

  {
    const stage = $('#live');
    const app = openWindow(stage);
    app.insertAdjacentHTML(
      'beforeend',
      `<div class="app-foot"><button type="button" aria-label="Parar el ejemplo" aria-pressed="false">${icon('pause')}</button><span class="total"></span><span class="cash">${icon('wallet')}<b></b></span></div>`,
    );
    stage.insertAdjacentHTML('beforeend', `<div class="opening" aria-hidden="true">${mark}</div>`);
    goTo(app, 'copy');
    const view = listOf(app);
    const rows = $('.rows', view);
    const reader = $('.reader span', view);
    const [total, cash] = [$('.total', app), $('.cash b', app)];
    const pause = $('.app-foot button', app);
    const add = $('#plug');
    const words = Object.fromEntries($$('.word').map((word) => [word.dataset.word, word]));
    let list, time, expected, extra, rest, isPaused;

    const fresh = () => {
      list = [];
      time = 0;
      expected = COMERS.length;
      extra = 0;
      rest = 0;
      rows.replaceChildren();
      add.disabled = false;
    };

    const plug = (data) => {
      const one = device(data);
      one.wait = 0.9;
      list.push(one);
      enter(rows, one);
    };

    const fill = (word, part) => {
      words[word].style.setProperty('--full', `${part * 100}%`);
      words[word].classList.toggle('full', part >= 1);
    };

    const draw = () => {
      const planned = [...COMERS, ...MORE.slice(0, extra)];
      const copying = list.filter(({ state }) => state === 'copy').length;
      const paid = list.filter(({ isPaid }) => isPaid);
      fill('plug', clamp(list.length / expected));
      fill('copy', clamp(list.reduce((sum, { done }) => sum + done, 0) / planned.reduce((sum, { files }) => sum + files, 0)));
      fill('charge', clamp(paid.length / expected));
      write(reader, copying === 1 ? 'copia en 1 dispositivo' : copying > 1 ? `copia en ${copying} dispositivos a la vez` : 'sin nada que copiar');
      write(total, `${list.length} ${list.length === 1 ? 'dispositivo' : 'dispositivos'}`);
      write(cash, money(paid.reduce((sum, { price }) => sum + price, 0)));
    };

    const scene = {
      tick(seconds) {
        if (isPaused) {
          return;
        }

        time += seconds;
        const arrived = list.length - extra;

        if (arrived < COMERS.length && time > 1.4 + arrived * 0.8) {
          plug(COMERS[arrived]);
        }

        list.forEach((one, index) => {
          one.wait -= seconds;

          if (one.state === 'done') {
            // Se cobra al rato de terminar.
            if (!one.isPaid && one.wait < 0) {
              one.isPaid = true;
              one.draw();
            }
          } else if (one.wait < 0) {
            one.copy(seconds * (1.5 + (index % 3) * 0.35));
            one.wait = one.state === 'done' ? 1.3 : -1;
          }
        });

        if (list.length === expected && list.every(({ isPaid }) => isPaid)) {
          rest += seconds;
          add.disabled = true;

          if (rest > 4) {
            fresh();
          }
        }

        draw();
      },
    };

    const press = (isOn) => {
      isPaused = isOn;
      pause.innerHTML = icon(isOn ? 'play' : 'pause');
      pause.setAttribute('aria-pressed', isOn);
    };

    pause.addEventListener('click', () => press(!isPaused));
    add.addEventListener('click', () => {
      expected += 1;
      plug(MORE[extra]);
      extra += 1;
      add.disabled = extra === MORE.length;
      press(false);
      draw();
    });

    fresh();

    if (isStill) {
      // Quieta: a mitad de una tarde cualquiera. Con el botón de seguir, se mueve.
      COMERS.forEach((data, index) => {
        plug(data);
        list[index].copy(data.files * [1, 0.8, 0.45, 0.6, 0.3][index]);
      });
      list[0].isPaid = true;
      list[0].draw();
      time = 9;
      draw();
      press(true);
      ['plug', 'copy', 'charge'].forEach((word) => fill(word, 1));
    }

    play(stage, scene);
  }

  // ─── Un día en el mostrador: una escena por paso ───

  {
    const stage = $('#scenes');
    const app = openWindow(stage);
    const body = $('.app-body', app);
    const add = (html) => {
      body.insertAdjacentHTML('beforeend', `<div class="view">${html}</div>`);
      return body.lastElementChild;
    };

    /** De 0 a 1 entre dos momentos, frenando al llegar. */
    const between = (time, from, to) => 1 - (1 - clamp((time - from) / (to - from))) ** 3;

    const arriving = () => {
      const view = listOf(app);
      const rows = $('.rows', view);
      write($('.reader span', view), 'sin nada que copiar');
      let list;
      return {
        view,
        menu: 'copy',
        reset: () => {
          list = [];
          rows.replaceChildren();
        },
        at(time) {
          [0.5, 1.4].forEach((when, index) => {
            if (time > when && list.length === index) {
              list.push(device(COMERS[index]));
              enter(rows, list[index]);
            }
          });
        },
      };
    };

    const copying = () => {
      const view = listOf(app);
      const list = COMERS.map(device);
      $('.rows', view).append(...list.map(({ row }) => row));
      return {
        view,
        menu: 'copy',
        reset: () => list.forEach((one) => Object.assign(one, { done: 0, state: 'idle' }).draw()),
        at(time) {
          write($('.reader span', view), time > 1 ? 'se lee una vez y copia en 5' : '5 elegidos');
          view.classList.toggle('picked', time > 0.4 && time < 1);
          list.forEach((one, index) => {
            one.done = 0;
            one.copy(Math.max(0, time - 1) * (1.9 + (index % 3) * 0.4) * (one.files / 14));
            one.state = time < 1 ? 'idle' : one.state;
            one.draw();
          });
        },
      };
    };

    const continuing = () => {
      const series = [
        { name: 'Norte', upTo: 'va por 2x04', next: ['2x05', '2x09'] },
        { name: 'Valle de sal', upTo: 'va por 3x08', next: ['4x01', '4x05'] },
      ];
      const view = add(
        `<div class="sheet"><h4>Continuar</h4><p>Lo que sigue de cada cosa que se llevó por capítulos.</p>
          <div class="choice"><span>Capítulos</span><span>GB</span><span class="on">Dinero</span><span>Todos</span><b class="typed"></b></div>
          ${series.map(({ name, upTo }) => `<div class="serie">${icon('check')}<p><b>${name}</b> <small>${upTo}</small></p><span></span><b>0</b></div>`).join('')}
          <div class="sheet-end"><p></p><span class="act">Copiar</span></div></div>`,
      );
      const [typed, end, act] = [$('.typed', view), $('.sheet-end p', view), $('.act', view)];
      const lines = $$('.serie', view);
      return {
        view,
        menu: 'copy',
        reset: () => undefined,
        at(time) {
          write(typed, time > 1.3 ? '$20' : time > 0.9 ? '$2' : '$');
          const count = Math.floor(between(time, 1.7, 3.4) * 10);
          lines.forEach((line, index) => {
            const mine = Math.floor((count + 1 - index) / 2);
            line.classList.toggle('on', mine > 0);
            const [from, to] = series[index].next;
            const until = `${to.slice(0, 2)}${String(Number(from.slice(2)) + mine - 1).padStart(2, '0')}`;
            write($('span', line), mine > 1 ? `${from} a ${until}` : mine === 1 ? from : '');
            write(line.lastElementChild, String(mine));
          });
          write(end, `${count} capítulos   ${money(count * 2)}`);
          act.classList.toggle('press', time > 4 && time < 4.4);
        },
      };
    };

    const converting = () => {
      const jobs = [
        ['El faro azul.mkv', 4, 1.5],
        ['Verano claro (2023).mkv', 4, 1.6],
        ['Norte 1x01.avi', 1.4, 0.6],
        ['Norte 1x02.avi', 1.4, 0.6],
      ];
      const view = add(
        `<div class="reader">${icon('clapperboard')}<b>Cola</b><span>Cualquier televisor</span></div><div class="rows">${jobs
          .map(
            ([name]) => `<div class="row job">${icon('clock', 'row-icon')}<div class="row-name"><p><b>${name}</b></p><small></small></div>
              <div class="row-run"><p><span></span><b></b></p><div class="bar"><i></i></div></div></div>`,
          )
          .join('')}</div>`,
      );
      const lines = $$('.row', view);
      return {
        view,
        menu: 'clapperboard',
        reset: () => undefined,
        at(time) {
          jobs.forEach(([, before, after], index) => {
            const part = clamp((time - 0.4 - index * 1.6) / 1.6);
            const line = lines[index];
            line.dataset.state = part === 1 ? 'done' : part > 0 ? 'copy' : 'queued';
            $('use', line).setAttribute('href', `#i-${part === 1 ? 'check' : part > 0 ? 'clapperboard' : 'clock'}`);
            $('.bar i', line).style.transform = `scaleX(${part})`;
            write($('.row-run span', line), part === 1 ? 'Hecho' : part > 0 ? '' : 'En espera');
            write($('.row-run b', line), part > 0 ? `${Math.floor(part * 100)}%` : '');
            write($('small', line), part === 1 ? `${size(before)} antes, ${size(after)} ahora` : size(before));
          });
        },
      };
    };

    const HOURS = [2, 1, 4, 3, 1, 3, 4, 2, 3, 2];

    const watching = () => {
      const view = add(
        `<div class="phone"><div class="phone-top">${mark}<p><b>Copias Luz</b><small>Cómo va el negocio</small></p><em>En vivo</em></div>
          <div class="phone-card"><small>Caja de Luis</small><strong></strong><p><span>Fondo $50</span><span>Gastos $12</span></p></div>
          <div class="phone-two"><div class="phone-card"><small>Visitas</small><strong></strong></div><div class="phone-card"><small>Copiado</small><strong></strong></div></div>
          <div class="phone-card"><small>Cobrado, hora por hora</small><div class="hours">${HOURS.map((hour) => `<i style="--h: ${hour / 4}"></i>`).join('')}</div></div></div>`,
      );
      const [cash, visits, copied] = $$('strong', view);
      return {
        view,
        reset: () => undefined,
        at(time) {
          const part = between(time, 0.3, 1.8);
          write(cash, money(Math.round(224 * part)));
          write(visits, String(Math.round(14 * part)));
          write(copied, `${Math.round(291 * part)} GB`);
          $$('.hours i', view).forEach((bar, index) => (bar.style.transform = `scaleY(${between(time, 0.5 + index * 0.08, 1.3 + index * 0.08)})`));
        },
      };
    };

    const closing = () => {
      const lines = [
        ['Fondo', 50],
        ['Cobrado', 246],
        ['Gastos', -12],
      ];
      const view = add(
        `<div class="sheet"><h4>Cerrar el turno</h4><p>Cuenta el efectivo de la caja y escribe cuánto hay.</p>
          ${lines.map(([name]) => `<div class="sum"><span>${name}</span><b></b></div>`).join('')}
          <div class="sum whole"><span>Debería haber</span><b></b></div>
          <div class="count"><span>En la caja</span><b></b></div>
          <div class="sheet-end"><p class="match">${icon('check')}Cuadra</p><span class="act">Cerrar turno</span></div></div>`,
      );
      const sums = $$('.sum', view);
      const counted = $('.count b', view);
      return {
        view,
        menu: 'wallet',
        reset: () => undefined,
        at(time) {
          sums.forEach((line, index) => {
            line.classList.toggle('on', time > 0.3 + index * 0.45);
            const amount = index < 3 ? lines[index][1] : 284;
            write(line.lastElementChild, amount < 0 ? `−${money(-amount)}` : money(amount));
          });
          write(counted, '284,00'.slice(0, Math.max(0, Math.floor((time - 2.3) / 0.16))));
          $('.match', view).classList.toggle('on', time > 3.6);
          $('.act', view).classList.toggle('press', time > 4.6 && time < 5);
        },
      };
    };

    const scenes = [arriving(), copying(), continuing(), converting(), watching(), closing()];
    const steps = $$('.step');
    /** El momento en que cada escena ya lo ha contado todo. */
    const END = 9;
    let current, time;

    const show = (index) => {
      if (index === current) {
        return;
      }

      current = index;
      time = 0;
      scenes.forEach(({ view }, other) => {
        view.classList.toggle('on', other === index);
        view.classList.toggle('past', other < index);
      });
      steps.forEach((step, other) => step.classList.toggle('on', other === index));
      stage.classList.toggle('on-phone', scenes[index].menu === undefined);
      goTo(app, scenes[index].menu);
      scenes[index].reset();
      scenes[index].at(0);

      if (isStill) {
        time = END;
        [0.6, 1.5, 5.5].forEach((moment) => scenes[index].at(index === 1 ? 4 : moment));
      }
    };

    show(0);
    play(stage, {
      tick(seconds) {
        if (time < END) {
          time += seconds;
          scenes[current].at(time);
        }
      },
    });

    // Manda el paso que cruza la línea: en ancho, el centro; en estrecho, por debajo de la ventana.
    let queued = false;
    const follow = () => {
      queued = false;
      const line = innerHeight * (matchMedia('(min-width: 60rem)').matches ? 0.55 : 0.8);
      const passed = steps.findLastIndex((step) => step.getBoundingClientRect().top < line);
      show(Math.max(0, passed));
    };
    addEventListener(
      'scroll',
      () => {
        if (!queued) {
          queued = true;
          requestAnimationFrame(follow);
        }
      },
      { passive: true },
    );
    follow();
  }

  // ─── Todo lo que hace: la barra de la app ───

  {
    const tabs = $$('.tab');
    const panels = $$('.panel');
    const list = $('.tabs');

    list.insertAdjacentHTML('afterbegin', '<span class="pill" role="presentation"></span>');
    const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
    const chosen = () => tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
    const panelOf = (tab) => document.getElementById(tab.getAttribute('aria-controls'));
    const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
    /** Lo que se mueve ahora. Al elegir otra a mitad, se acaba de golpe. */
    let moving = [];
    let leaving;

    const settle = () => {
      moving.forEach((one) => one.cancel());
      moving = [];

      if (leaving) {
        leaving.classList.remove('leaving');
        leaving.inert = false;
        leaving.hidden = true;
        leaving = undefined;
      }
    };

    /** La captura vieja y la nueva van juntas al sitio nuevo; encima, la nueva entra por el lado hacia el que se va en la barra. */
    const change = async (from, to, way) => {
      settle();
      leaving = from;
      from.classList.add('leaving');
      from.inert = true;
      to.hidden = false;

      const move = (node, frames, options) => {
        const one = node.animate(frames, { duration: 550, easing: EASE, fill: 'both', ...options });
        moving.push(one);
        return one;
      };
      const texts = (panel) => [...panel.children].filter((node) => !node.matches('.shot'));
      const [before, after] = [$('.shot', from), $('.shot', to)];
      const image = $('img', after);
      const gap = after.offsetTop - before.offsetTop;
      texts(from).forEach((node) => move(node, { opacity: [1, 0] }, { duration: 140 }));
      texts(to).forEach((node, index) =>
        move(node, { opacity: [0, 1], transform: [`translateY(${way * 1.25}rem)`, 'none'] }, { delay: 90 + index * 50 }),
      );
      move(before, { transform: ['none', `translateY(${gap}px)`] });
      move(after, { transform: [`translateY(${-gap}px)`, 'none'] });
      const hidden = move(after, { opacity: [0, 0] }, { duration: 0 });

      // Con la captura ya bajada no espera nada; si tarda, entra sin ella y la captura aparece al llegar.
      image.loading = 'eager';
      image.classList.toggle('late', !image.complete);
      const ready = image.decode().catch(() => undefined);
      ready.then(() => image.classList.remove('late'));
      await Promise.race([ready, wait(600)]);

      if (leaving !== from || to.hidden) {
        return;
      }

      hidden.cancel();
      move(after, { opacity: [0, 1] }, { duration: 380, easing: 'ease-out' });
      const last = move(image, { transform: [`translateY(${way * 9}%) scale(1.04)`, 'none'] }, { duration: 650 });
      last.onfinish = settle;
    };

    const choose = (tab, isAsked) => {
      const old = chosen();
      tabs.forEach((one) => {
        one.setAttribute('aria-selected', one === tab);
        one.tabIndex = one === tab ? 0 : -1;
      });
      slide(list, tab);

      if (isAsked && !isStill) {
        if (tab !== old) {
          change(panelOf(old), panelOf(tab), tabs.indexOf(tab) > tabs.indexOf(old) ? 1 : -1);
        }
      } else {
        panels.forEach((panel) => (panel.hidden = panel !== panelOf(tab)));
      }

      if (isAsked) {
        list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: isStill ? 'auto' : 'smooth' });
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => choose(tab, true));
      // Al acercarse ya se va bajando su captura.
      tab.addEventListener('pointerenter', () => ($('.shot img', panelOf(tab)).loading = 'eager'));
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
        const next = step ? tabs.at((index + step) % tabs.length) : { Home: tabs[0], End: tabs.at(-1) }[event.key];

        if (next) {
          event.preventDefault();
          choose(next, true);
          next.focus();
        }
      });
    });
    choose(tabs.find((tab) => `#${tab.getAttribute('aria-controls')}` === location.hash) ?? tabs[0]);
    // Al cambiar de ancho o llegar la letra, el fondo sigue debajo de lo suyo.
    new ResizeObserver(() => slide(list, chosen())).observe(list);
  }

  // ─── Se quita la memoria a la mitad ───

  {
    const stage = $('#cut');
    const app = openWindow(stage, { isWhole: false });
    const one = device({ name: 'KINGSTON 32', client: 'Marta', files: 40, price: 80, title: 'Norte' });
    const button = $('#pull');
    $('.app-body', app).append(one.row);
    one.copy(9);

    const LABEL = { copy: 'Quitar la memoria', off: 'Volver a ponerla', done: 'Copiar otra vez' };
    const label = () => write(button, LABEL[one.state]);

    button.addEventListener('click', () => {
      if (one.state === 'done') {
        one.done = 0;
      }

      one.state = one.state === 'copy' ? 'off' : 'copy';
      one.draw();
      label();
    });

    play(stage, {
      tick(seconds) {
        if (one.state === 'copy') {
          one.copy(seconds * 1.6);
          label();
        }
      },
    });
  }

  // ─── La descarga, con el sistema de quien mira ───

  {
    const agent = navigator.userAgent;
    const system = /Android|iPhone|iPad/.test(agent)
      ? undefined
      : /Windows/.test(agent)
        ? 'windows'
        : /Mac/.test(agent)
          ? 'mac'
          : /Linux/.test(agent)
            ? 'linux'
            : undefined;
    const mine = $(`[data-system="${system}"]`);

    if (mine) {
      mine.classList.add('mine');
      mine.parentElement.prepend(mine);
      write($('#get'), `Descargar para ${{ windows: 'Windows', mac: 'Mac', linux: 'Linux' }[system]}`);
    }
  }

  // Los enlaces de cuando aquí estaba el manual.
  if (location.protocol.startsWith('http') && location.hash.length > 1 && !document.getElementById(decodeURIComponent(location.hash.slice(1)))) {
    location.replace(`manual/${location.hash}`);
  }
}
