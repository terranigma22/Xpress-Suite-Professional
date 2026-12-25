// Un día con la suite: la ventana de la app en pequeño, dibujada aquí, que hace sola lo que cuenta cada paso.
// Lo que se lee está en el HTML (`.day-steps`); aquí, lo que pasa. Saltar a un paso repite de golpe los de antes.
{
  const day = document.querySelector('.day');
  const chapter = day.closest('article');
  const notes = [...document.querySelectorAll('.day-steps li')];

  /** La ventana se dibuja siempre de este ancho y se encoge hasta lo que haya. */
  const WIDE = 1160;
  const PER_FILE = 2;
  const GB = 0.5;
  /** Ficheros por segundo de cada dispositivo: más deprisa que de verdad, que para eso es un ejemplo. */
  const PACE = 1.7;
  const TICK = 0.05;

  const icon = (name, more = '') => `<svg class="i ${more}" aria-hidden="true"><use href="#i-${name}" /></svg>`;
  const money = (amount) => `${amount < 0 ? '-' : ''}$${Math.abs(amount).toFixed(2).replace('.', ',')}`;
  const size = (files) => `${(files * GB).toFixed(1).replace('.', ',').replace(',0', '')} GB`;
  const files = (count) => `${count} ${count === 1 ? 'fichero' : 'ficheros'}`;
  const mark = document.querySelector('.brand svg').outerHTML;

  // ─── Lo que hay en la ventana ───

  let s;

  const fresh = () => ({
    section: 'login',
    user: undefined,
    chosen: false,
    typed: 0,
    shift: false,
    targets: [],
    picked: [],
    dialog: undefined,
    menu: undefined,
    toast: undefined,
    drag: undefined,
    jobs: [],
    visits: [],
    cash: 0,
    aim: undefined,
    clicks: 0,
    counted: '',
  });

  const find = (id) => s.targets.find((one) => one.id === id);

  const plug = (id, name, client, free) =>
    s.targets.push({ id, name, client, free, title: '', first: 1, season: 1, total: 0, done: 0, paid: 0, state: 'idle' });
  const unplug = (id) => (s.targets = s.targets.filter((one) => one.id !== id));

  const copy = (id, title, season, first, total, pace = PACE) =>
    Object.assign(find(id), { title, season, first, total, pace, done: 0, state: 'copy' });

  const priceOf = (target) => target.total * PER_FILE;

  function charge(id) {
    const target = find(id);
    s.cash += priceOf(target) - target.paid;
    target.paid = priceOf(target);
  }

  const visit = (time, name, client, count, paid, outside = 0) => s.visits.unshift({ time, name, client, count, paid, outside });

  /** Lo que avanza solo. */
  function advance(seconds) {
    for (const target of s.targets.filter(({ state }) => state === 'copy')) {
      target.done = Math.min(target.total, target.done + seconds * target.pace);
      target.state = target.done === target.total ? 'done' : 'copy';
    }

    const job = s.jobs.find(({ done }) => done < 1);
    if (job && s.isConverting) {
      job.done = Math.min(1, job.done + seconds / 1.7);
    }
  }

  // ─── Los pasos: cuánto dura cada uno y qué pasa en cada segundo ───

  const go = (section) => () => Object.assign(s, { section, menu: undefined, dialog: undefined, picked: [] });
  const aim = (at) => () => (s.aim = at);
  const click = (then) => () => {
    s.clicks++;
    then?.();
  };
  const type = (from, count, put) => Array.from({ length: count }, (_, index) => [from + index * 0.13, () => put(index + 1)]);
  const say = (text) => () => (s.toast = text);
  const hush = () => (s.toast = undefined);

  const steps = [
    {
      lasts: 7.5,
      beats: [
        [0.6, aim('[data-k=LU]')],
        [1.6, click(() => (s.chosen = true))],
        ...type(2.1, 7, (count) => (s.typed = count)),
        [3.2, aim('.enter')],
        [4, click(() => Object.assign(s, { section: 'copy', user: 'Luis', dialog: 'shift' }))],
        [4.8, aim('.yes')],
        [5.9, click(() => Object.assign(s, { shift: true, dialog: undefined }))],
      ],
    },
    {
      lasts: 6,
      beats: [
        [0.8, () => plug('kin', 'KINGSTON 32', 'Marta', 22)],
        [0.8, say('KINGSTON 32 conectado')],
        [2.4, () => plug('san', 'SANDISK 64', 'Marta', 41)],
        [2.4, say('SANDISK 64 conectado')],
        [4.8, hush],
      ],
    },
    {
      lasts: 8.5,
      beats: [
        [0.4, aim('[data-k=kin] .name')],
        [1.2, click(() => (s.picked = ['kin']))],
        [1.6, aim('[data-k=san] .name')],
        [2.3, click(() => (s.picked = ['kin', 'san']))],
        [2.9, aim('.edge')],
        [3.6, () => (s.drag = 'Valle de sal')],
        [3.8, aim('[data-k=san] .name')],
        [
          5,
          click(() => {
            s.drag = undefined;
            copy('kin', 'Valle de sal', 1, 1, 10, 0.9);
            copy('san', 'Valle de sal', 1, 1, 10, 0.9);
          }),
        ],
        [6.2, () => (s.picked = [])],
      ],
    },
    {
      lasts: 8,
      beats: [
        [0.4, aim('[data-k=kin] .price')],
        [1.3, click(() => (s.dialog = 'kin'))],
        [2.1, aim('.yes')],
        [3.4, click(() => (charge('kin'), (s.dialog = undefined)))],
        [4, aim('[data-k=san] .price')],
        [4.8, click(() => (s.dialog = 'san'))],
        [5.3, aim('.yes')],
        [6.3, click(() => (charge('san'), (s.dialog = undefined)))],
      ],
    },
    {
      lasts: 11,
      beats: [
        [
          0,
          () => {
            s.targets = [];
            visit('08:12 a. m.', 'KINGSTON 32', 'Marta', 10, 20);
            visit('08:12 a. m.', 'SANDISK 64', 'Marta', 10, 20);
            plug('hp', 'HP 128', 'Yoel', 73);
          },
        ],
        [0.8, aim('[data-k=hp] .name')],
        [1.7, click(() => Object.assign(s, { menu: 'hp', picked: ['hp'] }))],
        [2.3, aim('.menu .on')],
        [3.3, click(() => Object.assign(s, { menu: undefined, dialog: 'continue', by: 'Capítulos', amount: '3' }))],
        [4.1, aim('[data-k=Dinero]')],
        [5, click(() => Object.assign(s, { by: 'Dinero', amount: '' }))],
        [5.6, () => (s.amount = '2')],
        [5.9, () => (s.amount = '20')],
        [6.7, aim('.yes')],
        [
          8,
          click(() => {
            s.dialog = undefined;
            copy('hp', 'Norte', 2, 5, 10);
          }),
        ],
        [9, () => (s.picked = [])],
      ],
    },
    {
      lasts: 10,
      beats: [
        [
          0,
          () => {
            s.aim = undefined;
            find('hp').done = 0;
            find('hp').state = 'copy';
            charge('hp');
            plug('ada', 'ADATA 16', 'Pedro', 9);
            copy('ada', 'El faro azul', 1, 1, 12);
            charge('ada');
          },
        ],
        [1.8, () => (find('ada').state = 'off')],
        [1.8, say('ADATA 16 desconectado')],
        [4.6, () => (find('ada').state = 'copy')],
        [4.6, say('ADATA 16 conectado')],
        [7, hush],
      ],
    },
    {
      lasts: 9.5,
      beats: [
        [
          0,
          () => {
            unplug('hp');
            visit('09:40 a. m.', 'HP 128', 'Yoel', 10, 20);
            Object.assign(find('ada'), { done: 12, state: 'done' });
          },
        ],
        [0.8, aim('[data-k=ada] .name')],
        [1.8, click(() => (s.picked = ['ada']))],
        [2.6, () => Object.assign(find('ada'), { total: 9, done: 9 })],
        [4, aim('[data-k=ada] .price')],
        [5.2, click(() => (s.dialog = 'ada'))],
        [6, aim('.yes')],
        [7.6, click(() => (charge('ada'), Object.assign(s, { dialog: undefined, picked: [] })))],
      ],
    },
    {
      lasts: 10.5,
      beats: [
        [
          0,
          () => {
            unplug('ada');
            visit('10:25 a. m.', 'ADATA 16', 'Pedro', 9, 18);
            plug('lex', 'LEXAR 32', 'Carmen', 12);
            s.jobs = ['Verano claro', 'Doble fondo', 'Arena viva'].map((name) => ({ name, done: 0 }));
          },
        ],
        [0.5, aim('nav [data-k=convert]')],
        [1.4, click(go('convert'))],
        [1.6, () => (s.isConverting = true)],
        [7.2, aim('nav [data-k=copy]')],
        [8, click(go('copy'))],
        [8.3, () => copy('lex', 'Verano claro', 0, 0, 3)],
      ],
    },
    {
      lasts: 6.5,
      beats: [
        [
          0,
          () => {
            s.section = 'copy';
            charge('lex');
            unplug('lex');
            visit('02:10 p. m.', 'LEXAR 32', 'Carmen', 3, 6);
            s.aim = undefined;
            plug('tos', 'TOSHIBA 16', '', 9);
          },
        ],
        [2, () => Object.assign(find('tos'), { outside: 0 })],
        ...Array.from({ length: 8 }, (_, index) => [2.2 + index * 0.35, () => (find('tos').outside = index + 1)]),
      ],
    },
    {
      lasts: 9.5,
      beats: [
        [
          0,
          () => {
            unplug('tos');
            visit('04:45 p. m.', 'TOSHIBA 16', '', 0, 0, 8);
          },
        ],
        [0.5, aim('.avatar')],
        [1.4, click(() => (s.menu = 'user'))],
        [2, aim('.menu .on')],
        [3, click(() => Object.assign(s, { menu: undefined, dialog: 'close' }))],
        [4.2, () => (s.counted = '8')],
        [4.5, () => (s.counted = '84')],
        [5.4, aim('.yes')],
        [7.4, click(() => Object.assign(s, { section: 'login', user: undefined, shift: false, dialog: undefined, chosen: false, typed: 0 }))],
      ],
    },
    {
      lasts: 7,
      beats: [
        [0, () => Object.assign(s, { section: 'home', user: 'Rosa' })],
        [1.5, aim('.card-money')],
      ],
    },
    {
      lasts: 7.5,
      beats: [
        [0.4, aim('nav [data-k=stats]')],
        [1.4, click(go('stats'))],
        [2.6, aim('.outside')],
      ],
    },
  ];

  // ─── Cómo se ve ───

  const NAV = [
    ['home', 'layout-dashboard'],
    ['copy', 'copy'],
    ['explorer', 'folder-tree'],
    ['convert', 'clapperboard'],
    ['cash', 'wallet'],
    ['clients', 'contact-round', true],
    ['stats', 'chart-column'],
    ['watch', 'shield-alert', true],
    ['users', 'users', true],
    ['settings', 'settings'],
    ['license', 'key-round'],
    ['help', 'circle-help'],
  ];

  function rail() {
    const isAdmin = s.user === 'Rosa';
    const shown = NAV.filter(([, , adminOnly]) => isAdmin || !adminOnly);
    return `<nav class="rail">${icon('panel-left')}<span class="avatar">${s.user.slice(0, 2).toUpperCase()}</span>
      ${shown.map(([id, name]) => `<span data-k="${id}" class="${[s.section === id && 'on', id === 'stats' && 'gap'].filter(Boolean).join(' ')}">${icon(name)}</span>`).join('')}
      <span class="down">${icon('server')}</span>${icon('cog')}</nav>`;
  }

  function foot() {
    const live = s.targets.filter(({ state }) => state === 'copy');
    const total = live.reduce((sum, one) => sum + one.total, 0);
    const done = live.reduce((sum, one) => sum + one.done, 0);
    const queue = s.jobs.filter((job) => job.done < 1).length;
    return `<footer>${icon('copy')}<b>${live.length}</b>
      ${live.length > 0 ? `<span class="fill" style="--at:${(done / total) * 100}%"><i>${live.length * 41} MB/s</i><i>${size(done)}/${size(total)}</i></span>` : ''}
      ${icon('clapperboard')}<b>${queue}</b><span class="end">${icon('memory-stick')}</span><span class="fill ram" style="--at:${live.length > 0 ? 38 : 6}%"><i>${live.length > 0 ? 310 : 48} MB/1 GB</i></span>
      ${icon('wallet')}<strong class="till">${money(s.cash)}</strong></footer>`;
  }

  const COLORS = { idle: 'off', copy: 'copy', done: 'done', off: 'off' };

  /** Lo que se debe de un dispositivo, dicho como la app. */
  function dueOf(target) {
    const due = priceOf(target) - target.paid;
    if (target.total === 0) {
      return '';
    }

    const [tone, text] =
      due > 0 ? [target.state === 'done' ? 'pause' : 'error', 'Por cobrar'] : due < 0 ? ['pause', `${money(-due)} a devolver`] : ['done', 'Cobrado'];
    return `<div class="price"><b>${money(priceOf(target))}</b><small class="${tone}">${text}</small></div>`;
  }

  function row(target) {
    const { id, name, client, free, state, done, total, season, first, title, outside } = target;
    const at = total > 0 ? (done / total) * 100 : 0;
    const now = Math.min(total, Math.floor(done) + 1);
    const current = season > 0 ? `${title} ${season}x${String(first + now - 1).padStart(2, '0')}.mkv` : `${s.jobs[now - 1]?.name}.mp4`;
    const more = { idle: 'Memoria · USB · exFAT', copy: current, done: 'Terminado', off: 'Desconectado: sigue solo al volver' }[state];
    const part = total > 0 ? `<b>${size(done)}/${size(total)}</b> <b>${Math.floor(done)}/${total}</b> ` : '';
    return `<div class="row target ${s.picked.includes(id) ? 'picked' : ''} ${state === 'off' ? 'away' : ''}" data-k="${id}">
      ${icon('memory', COLORS[state])}
      <div class="grow"><div class="name"><b>${name}</b>${client ? `<span class="who">${icon('user')}${client}</span>` : ''}<small>USB · exFAT · ${free} GB libres</small></div>
      <small>${part}${outside === undefined ? more : `<span class="pause">${files(outside)} por fuera de la app</span>`}</small></div>
      ${dueOf(target)}
      <div class="pace"><div><small>${state === 'copy' ? '41 MB/s' : ''}</small><b>${total > 0 ? `${Math.floor(at)}%` : ''}</b></div>
      <span class="bar ${COLORS[state]}" style="--at:${at}%"></span></div></div>`;
  }

  function copyPage() {
    const live = s.targets.filter(({ state }) => state === 'copy');
    const titles = [...new Set(live.map(({ title }) => title))];
    const readers = titles.map((title) => {
      const mine = live.filter((one) => one.title === title);
      const at = (mine[0].done / mine[0].total) * 100;
      return `<div class="row" data-k="r-${title}">${icon('eye', 'done')}<div class="grow"><div class="name"><b>Catálogo</b><small>→ ${mine.length} ${mine.length === 1 ? 'destino' : 'destinos'}</small></div>
        <small>${title}</small></div><div class="pace"><div><small>${mine.length * 41} MB/s</small><b>${Math.floor(at)}%</b></div><span class="bar done" style="--at:${at}%"></span></div></div>`;
    });
    const empty = `<div class="empty">${icon('memory')}<b>Conecta una memoria, un disco o un celular</b><small>Aparece aquí solo.</small></div>`;
    return `<div class="tools"><span class="box">${icon('list')}<b>${s.targets.length}</b>${icon('chevron-down')}</span><span class="box">${icon('arrow-up-down')}Llegada${icon('chevron-down')}</span>
      <span class="end">${icon('search')}</span>${icon('copy')}${icon('star')}${icon('file')}${icon('rows-3')}</div>
      ${readers.length > 0 ? `<div class="head" data-k="hr">${icon('eye')}Lectores ${readers.length}</div>${readers.join('')}` : ''}
      ${s.targets.length > 0 ? `<div class="head" data-k="ht">${icon('send')}Destinos ${s.targets.length}</div>${s.targets.map(row).join('')}` : empty}
      <div class="bottom">${icon('pause')}${icon('chevron-up')}${icon('x', 'error')}${icon('copy-plus')}${icon('list-video')}${icon('arrow-left-right')}</div>`;
  }

  function convertPage() {
    const rows = s.jobs.map(({ name, done }, index) => {
      const isNow = s.isConverting && done < 1 && s.jobs.findIndex((job) => job.done < 1) === index;
      const [tone, sign, text] = done === 1 ? ['done', 'check', 'Hecho'] : isNow ? ['copy', 'zap', '3,4×'] : ['queued', 'clock', 'En espera'];
      return `<div class="row" data-k="${name}">${icon(sign, tone)}<div class="grow"><div class="name"><b>${name}.mp4</b><small>Cualquier televisor</small></div>
        <small>4 GB → <b>1,6 GB</b> <span class="done">−60 %</span></small></div>
        <div class="pace"><div><small class="${tone}">${text}</small><b>${done > 0 ? `${Math.floor(done * 100)}%` : ''}</b></div><span class="bar ${tone}" style="--at:${done * 100}%"></span></div></div>`;
    });
    return `<div class="tools"><span class="tabs"><span>${icon('clapperboard')}Preparar</span><span class="on">${icon('list-video')}Cola</span></span></div>${rows.join('')}`;
  }

  /** Lo cobrado en cada hora, y lo de siempre. */
  const HOURS = [
    ['8 a. m.', 40, 26],
    ['9 a. m.', 20, 14],
    ['10 a. m.', 18, 22],
    ['11 a. m.', 0, 10],
    ['12 p. m.', 0, 6],
    ['1 p. m.', 0, 4],
    ['2 p. m.', 6, 8],
    ['3 p. m.', 0, 6],
    ['4 p. m.', 0, 5],
  ];

  function homePage() {
    const card = (name, sign, value, note, tone = '') =>
      `<div class="stat ${name === 'Cobrado' ? 'card-money' : ''}"><small>${name}${icon(sign)}</small><b>${value}</b><small class="${tone}">${note}</small></div>`;
    const last = s.visits
      .slice(0, 4)
      .map(
        ({ name, client, count, outside, time }) =>
          `<div>${icon('memory')}<b>${name}</b>${client}<span class="end">${size(count + outside)}</span><small>${time}</small></div>`,
      );
    return `<div class="home"><h3>Buenas tardes, Rosa</h3>
      <div class="stats">${card('Cobrado', 'circle-dollar-sign', money(s.cash), '12 % más que otros días', 'done')}${card('Dispositivos', 'users', '6', 'Como siempre a esta hora')}
      ${card('Copiado', 'copy', '25 GB', '8 % más que otros días', 'done')}${card('Por cobrar', 'hand-coins', '$0,00', 'Todo cobrado')}</div>
      <div class="two"><div class="panel"><b>Cobrado</b><div class="chart">${HOURS.map(([hour, now, usual]) => `<span><i style="height:${usual * 2.5}%"></i><i class="now" style="height:${now * 2.5}%"></i><small>${hour}</small></span>`).join('')}</div></div>
      <div class="panel last"><b>Los últimos que pasaron</b>${last.join('')}</div></div></div>`;
  }

  function statsPage() {
    const rows = s.visits.map(
      ({ time, name, client, count, paid, outside }) => `<div class="row visit">
      <small>${time}</small>${icon('memory')}<span class="grow"><b>${name}</b> ${client}${outside > 0 ? ` <span class="outside pause">${outside} copiados por fuera de la app</span>` : ''}</span>
      <span>${count + outside}</span><span>${size(count + outside)}</span><b>${paid > 0 ? money(paid) : '—'}</b></div>`,
    );
    return `<div class="tools"><span class="tabs"><span>${icon('chart-column')}Resumen</span><span class="on">${icon('users')}Visitas</span><span>${icon('memory')}Dispositivos</span><span>${icon('contact-round')}Clientes</span></span></div>
      <div class="row visit top"><small>Cuándo</small><span class="grow">Dispositivo</span><span>Ficheros</span><span>Tamaño</span><span>Cobrado</span></div>${rows.join('')}`;
  }

  function loginPage() {
    const one = (name) =>
      `<span class="one ${s.chosen ? (name === 'Luis' ? 'on' : 'dim') : ''}" data-k="${name.slice(0, 2).toUpperCase()}"><span class="face">${name.slice(0, 2).toUpperCase()}</span>${name}</span>`;
    return `<div class="login"><div class="brand-side">${mark}<b>Copias Luz</b><small>Xpress Suite</small></div>
      <div class="who-side"><h3>${s.chosen ? 'Hola, Luis' : '¿Quién eres?'}</h3><div class="faces">${one('Rosa')}${one('Luis')}</div>
      <div class="pass">${s.chosen ? `<span class="field">${'•'.repeat(s.typed) || '<small>Contraseña</small>'}</span><span class="enter">${icon('arrow-right')}</span>` : ''}</div></div></div>`;
  }

  // ─── Lo que sale encima ───

  const sheet = (title, text, body, yes, sign = '') =>
    `<div class="veil"><div class="sheet"><h4>${title}</h4>${text ? `<p>${text}</p>` : ''}${body}<span class="yes">${sign}${yes}</span></div></div>`;

  function account(target) {
    const due = priceOf(target) - target.paid;
    const isBack = due < 0;
    const cell = (name, value, tone = '') => `<span><small>${name}</small><b class="${tone}">${money(value)}</b></span>`;
    const body = `<div class="cells">${cell('Precio', priceOf(target))}${cell('Cobrado', target.paid)}${cell(isBack ? 'Por devolver' : 'Por cobrar', Math.abs(due), 'pause')}</div><span class="field">$ <b>${Math.abs(due)}</b></span>`;
    const text = `${files(target.total)} · ${size(target.total)}${isBack ? ' · salieron 3 ya cobrados' : ''}`;
    return sheet(`${icon('memory')}${target.name}`, text, body, isBack ? 'Devolver' : 'Cobrar', icon('banknote'));
  }

  function goOn() {
    const count = s.by === 'Capítulos' ? 3 : Number(s.amount) / PER_FILE;
    const last = String(4 + count).padStart(2, '0');
    const tabs = ['Capítulos', 'GB', 'Dinero', 'Todos', 'Lo que quepa']
      .map((name) => `<span data-k="${name}" class="${name === s.by ? 'on' : ''}">${name}</span>`)
      .join('');
    return `<div class="veil"><div class="sheet wide"><h4>Continuar</h4><p>Lo que sigue de cada cosa que se llevó por capítulos, buscado en tus discos.</p>
      <div class="by"><span class="tabs">${tabs}</span><span class="field small">${s.by === 'Dinero' ? '$ ' : ''}<b>${s.amount}</b></span></div>
      <div class="line">${icon('check', 'tick')}<div class="grow"><b>Norte</b> <small>va por 2x04</small><br />${count > 0 ? `2x05 → 2x${last}` : '—'} <small>Catálogo</small></div><small>${size(count)}</small></div>
      <div class="end-line"><small>${count} capítulos · ${size(count)}</small><b>${money(count * PER_FILE)}</b><span class="yes">Copiar</span></div></div></div>`;
  }

  function over() {
    if (s.dialog === 'shift') {
      return sheet('¿Abrir tu turno?', 'Lo que se copia y se cobra se apunta en el turno abierto.', '', 'Abrir turno');
    }

    if (s.dialog === 'close') {
      const result = Number(s.counted) === s.cash ? `<span class="done">${icon('check')}Cuadra</span>` : '<span>&nbsp;</span>';
      const body = `<div class="pair"><span>Debería haber</span><b>${money(s.cash)}</b></div><span class="field">$ <b>${s.counted}</b></span>${result}`;
      return sheet('Cerrar el turno', 'Cuenta el efectivo de la caja y escribe cuánto hay.', body, 'Cerrar turno');
    }

    return s.dialog === 'continue' ? goOn() : s.dialog ? account(find(s.dialog)) : '';
  }

  function menu() {
    if (s.menu === 'user') {
      return `<div class="menu" style="left:64px;top:44px"><span>${icon('key-round')}Cambiar mi contraseña</span><span class="on">${icon('wallet')}Cerrar mi turno</span></div>`;
    }

    return s.menu
      ? `<div class="menu" style="left:300px;top:128px"><span>${icon('pause')}Pausar</span><span>${icon('copy-plus')}Clonar la lista de…</span><span class="on">${icon('list-video')}Continuar…</span><span>${icon('user')}Cliente…</span><span>${icon('circle-dollar-sign')}Cobrar…</span><span>${icon('eye')}Ver por dentro</span></div>`
      : '';
  }

  const PAGES = { copy: copyPage, convert: convertPage, home: homePage, stats: statsPage };

  const view = () =>
    `${s.section === 'login' ? loginPage() : `${rail()}<main data-k="${s.section}">${PAGES[s.section]()}</main>${foot()}`}
    <span class="edge"></span>${menu()}${over()}${s.toast ? `<div class="note" data-k="${s.toast}">${icon('memory')}${s.toast}</div>` : ''}`;

  // ─── Pintar: solo se toca lo que cambió, y así lo que entra se anima una vez ───

  const keyOf = (node) => `${node.nodeName}${node.dataset?.k ?? node.classList?.[0] ?? ''}`;

  function morph(old, now) {
    if (old.nodeType === Node.TEXT_NODE) {
      if (old.data !== now.data) {
        old.data = now.data;
      }
      return;
    }

    for (const { name } of [...old.attributes].filter(({ name }) => !now.hasAttribute(name))) {
      old.removeAttribute(name);
    }
    for (const { name, value } of [...now.attributes].filter(({ name, value }) => old.getAttribute(name) !== value)) {
      old.setAttribute(name, value);
    }
    morphAll(old, now);
  }

  function morphAll(old, now) {
    let at = old.firstChild;

    for (const wanted of [...now.childNodes]) {
      let same = at;
      while (same && keyOf(same) !== keyOf(wanted)) {
        same = same.nextSibling;
      }

      if (!same) {
        old.insertBefore(wanted, at);
        continue;
      }

      while (at !== same) {
        const gone = at;
        at = at.nextSibling;
        gone.remove();
      }
      at = same.nextSibling;
      morph(same, wanted);
    }

    while (at) {
      const gone = at;
      at = at.nextSibling;
      gone.remove();
    }
  }

  // ─── El reproductor ───

  day.innerHTML = `<div class="stage"><div class="app"><div class="screen"></div><div class="cursor">${icon('mouse-pointer-2')}<span class="carry"></span></div></div>
    <button type="button" class="big" aria-label="Ver el día">${icon('play')}</button></div>
    <div class="controls"><button type="button" class="prev" aria-label="Paso anterior">${icon('skip-back')}</button><button type="button" class="toggle">${icon('play')}</button>
    <button type="button" class="next-step" aria-label="Paso siguiente">${icon('skip-forward')}</button>
    <div class="track">${notes.map((note) => `<button type="button" title="${note.querySelector('time').textContent} · ${note.querySelector('b').textContent}"><i></i></button>`).join('')}</div></div>`;

  const part = (name) => day.querySelector(name);
  const [stage, screen, cursor, carry, toggle, big] = ['.stage', '.screen', '.cursor', '.carry', '.toggle', '.big'].map(part);
  const track = [...day.querySelectorAll('.track button')];

  let step = 0;
  let passed = 0;
  let isPlaying = false;
  let clicks = 0;
  let before;
  let waiting;
  /** El primero, y volver a empezar, van con el botón grande encima. */
  let isResting = true;

  function run(index, from, to) {
    steps[index].beats.filter(([at]) => at >= from && at < to).forEach(([, act]) => act());
    advance(to - from);
  }

  function jump(index) {
    s = fresh();
    for (let past = 0; past < index; past++) {
      for (let at = 0; at < steps[past].lasts; at += TICK) {
        run(past, at, at + TICK);
      }
    }
    step = index;
    passed = 0;
    s.toast = undefined;
    paint();
  }

  function paint() {
    const now = document.createElement('div');
    now.innerHTML = view();
    morphAll(screen, now);

    const scale = stage.clientWidth / WIDE;
    const target = s.aim && screen.querySelector(s.aim);
    if (target && scale > 0) {
      const [box, home] = [target.getBoundingClientRect(), screen.getBoundingClientRect()];
      cursor.style.translate = `${(box.left - home.left + Math.min(box.width / 2, 90 * scale)) / scale}px ${(box.top - home.top + box.height / 2) / scale}px`;
    }
    cursor.classList.toggle('is-on', s.aim !== undefined);
    carry.innerHTML = s.drag ? `${icon('folder')}${s.drag}` : '';

    if (clicks !== s.clicks) {
      clicks = s.clicks;
      cursor.classList.remove('press');
      void cursor.offsetWidth;
      cursor.classList.add('press');
    }

    notes.forEach((note, index) => note.classList.toggle('is-now', index === step));
    track.forEach((button, index) =>
      button.firstChild.style.setProperty('--at', index < step ? '100%' : index > step ? '0%' : `${(passed / steps[step].lasts) * 100}%`),
    );
  }

  function play(isOn) {
    isPlaying = isOn;
    isResting &&= !isOn;
    before = undefined;
    big.hidden = !isResting;
    toggle.innerHTML = icon(isOn ? 'pause' : 'play');
    toggle.setAttribute('aria-label', isOn ? 'Pausar' : 'Seguir');
    cancelAnimationFrame(waiting);
    if (isOn) {
      waiting = requestAnimationFrame(frame);
    }
  }

  function frame(now) {
    if (!isPlaying) {
      return;
    }

    const seconds = Math.min(0.1, (now - (before ?? now)) / 1000);
    before = now;
    run(step, passed, passed + seconds);
    passed += seconds;

    if (passed >= steps[step].lasts) {
      if (step === steps.length - 1) {
        isResting = true;
        play(false);
        return;
      }
      step++;
      passed = 0;
    }

    paint();
    waiting = requestAnimationFrame(frame);
  }

  function start() {
    if (isResting && step === steps.length - 1) {
      jump(0);
    }
    play(true);
  }

  const moveTo = (index) => {
    jump(Math.max(0, Math.min(steps.length - 1, index)));
    play(true);
  };

  big.addEventListener('click', start);
  toggle.addEventListener('click', () => (isPlaying ? play(false) : start()));
  part('.prev').addEventListener('click', () => moveTo(passed > 2 ? step : step - 1));
  part('.next-step').addEventListener('click', () => moveTo(step + 1));
  track.forEach((button, index) => button.addEventListener('click', () => moveTo(index)));

  // Al irse a otro capítulo, o a otra ventana, se para.
  window.addEventListener('hashchange', () => chapter.classList.contains('is-open') || play(false));
  document.addEventListener('visibilitychange', () => document.hidden && play(false));

  new ResizeObserver(() => {
    stage.style.setProperty('--scale', stage.clientWidth / WIDE);
    paint();
  }).observe(stage);

  jump(0);
}
