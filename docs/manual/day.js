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

  /** En inglés, lo que cambia. Lo demás (nombres y títulos) es igual. */
  const ENGLISH = {
    fichero: 'file',
    ficheros: 'files',
    ' conectado': ' connected',
    ' desconectado': ' disconnected',
    'Por cobrar': 'To charge',
    ' a devolver': ' to give back',
    Cobrado: 'Charged',
    Terminado: 'Done',
    'Desconectado: sigue solo al volver': 'Disconnected: goes on by itself when it returns',
    ' libres': ' free',
    ' por fuera de la app': ' outside the app',
    ' copiados por fuera de la app': ' copied outside the app',
    Catálogo: 'Catalog',
    ' de ': ' of ',
    'Nada todavía': 'Nothing yet',
    'Conecta una memoria, un disco o un celular': 'Plug in a memory stick, a disk or a phone',
    'Aparece aquí solo.': 'It shows up here by itself.',
    Llegada: 'Arrival',
    Lectores: 'Readers',
    destino: 'target',
    destinos: 'targets',
    Destinos: 'Targets',
    '3,4×': '3.4×',
    '1,6 GB': '1.6 GB',
    'En espera': 'Waiting',
    'Cualquier televisor': 'Any TV',
    Preparar: 'Prepare',
    Cola: 'Queue',
    Añadir: 'Add',
    'En proceso': 'In progress',
    Hechos: 'Done',
    Fichero: 'File',
    Estado: 'State',
    'A la vez': 'At once',
    ' hecho': ' done',
    ' hechos': ' done',
    'Buenas tardes, Rosa': 'Good afternoon, Rosa',
    '12 % más que otros días': '12% more than other days',
    '8 % más que otros días': '8% more than other days',
    'Como siempre a esta hora': 'As usual at this time',
    'Nadie debe nada': 'Nobody owes anything',
    Dispositivos: 'Devices',
    Copiado: 'Copied',
    'Los últimos que pasaron': 'Last ones in',
    Resumen: 'Summary',
    Visitas: 'Visits',
    Clientes: 'Clients',
    Cuándo: 'When',
    Dispositivo: 'Device',
    Ficheros: 'Files',
    Tamaño: 'Size',
    'Hola, Luis': 'Hi, Luis',
    '¿Quién eres?': 'Who are you?',
    Contraseña: 'Password',
    'código abierto': 'open source',
    'Entrar solo a mirar': 'Just look',
    'Martes, 29 de diciembre': 'Tuesday, December 29',
    'Mar, 29 dic 2026': 'Tue, Dec 29, 2026',
    '29 dic': 'Dec 29',
    Hoy: 'Today',
    '14 días': '14 days',
    'Lo normal': 'Usual',
    'Pide atención': 'Needs attention',
    'Nada pendiente': 'Nothing pending',
    Ahora: 'Now',
    'No se está copiando nada': 'Nothing is being copied',
    'Lo más pedido': 'Most requested',
    ' visita': ' visit',
    ' visitas': ' visits',
    Convertido: 'Converted',
    Comparar: 'Compare',
    Registro: 'Log',
    Borrados: 'Deleted',
    Filtros: 'Filters',
    Precio: 'Price',
    'Por devolver': 'To give back',
    ' · salieron 3 ya cobrados': ' · 3 already charged were removed',
    Devolver: 'Give back',
    Cobrar: 'Charge',
    Capítulos: 'Chapters',
    Dinero: 'Money',
    Todos: 'All',
    'Lo que quepa': 'What fits',
    Continuar: 'Continue',
    'Lo que sigue de cada cosa que se llevó por capítulos, buscado en tus discos.':
      'What comes next in everything they took by episodes, found on your disks.',
    'va por ': 'up to ',
    ' capítulos': ' episodes',
    Copiar: 'Copy',
    '¿Abrir tu turno?': 'Open your shift?',
    'Lo que se copia y se cobra se apunta en el turno abierto.': 'What is copied and charged is recorded in the open shift.',
    'Abrir turno': 'Open shift',
    Cuadra: 'It matches',
    'Debería haber': 'There should be',
    'Cerrar el turno': 'Close the shift',
    'Cuenta el efectivo de la caja y escribe cuánto hay.': 'Count the cash in the box and type how much there is.',
    'Cerrar turno': 'Close shift',
    'Cambiar mi contraseña': 'Change my password',
    'Cerrar mi turno': 'Close my shift',
    Pausar: 'Pause',
    'Clonar la lista de': 'Clone the list of',
    Cliente: 'Client',
    'Ver por dentro': 'Look inside',
    'Paso anterior': 'Previous step',
    'Paso siguiente': 'Next step',
    Seguir: 'Resume',
  };
  const isEnglish = document.documentElement.lang === 'en';
  const t = (text) => (isEnglish ? (ENGLISH[text] ?? text) : text);
  const comma = isEnglish ? '.' : ',';
  const hour = (text) => (isEnglish ? text.replace(/^0/, '').replace('a. m.', 'AM').replace('p. m.', 'PM') : text);

  const icon = (name, more = '') => `<svg class="i ${more}" aria-hidden="true"><use href="#i-${name}" /></svg>`;
  const money = (amount) => `${amount < 0 ? '-' : ''}$${Math.abs(amount).toFixed(2).replace('.', comma)}`;
  const size = (files) => `${(files * GB).toFixed(1).replace('.0', '').replace('.', comma)} GB`;
  const files = (count) => `${count} ${count === 1 ? t('fichero') : t('ficheros')}`;
  const left = (count) => {
    const seconds = Math.ceil((count * GB * 1000) / 41);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };
  const mark = document.querySelector('.brand svg').outerHTML;

  // ─── Lo que hay en la ventana ───

  let s;
  let step = 0;

  const fresh = () => ({
    section: 'login',
    user: undefined,
    chosen: false,
    typed: 0,
    shift: false,
    targets: [],
    picked: [],
    welcome: undefined,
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

  const plug = (id, name, client, free, room) =>
    s.targets.push({ id, name, client, free, room, title: '', first: 1, season: 1, total: 0, done: 0, paid: 0, state: 'idle' });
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
      lasts: 8.6,
      beats: [
        [0.6, aim('[data-k=LU]')],
        [1.6, click(() => (s.chosen = true))],
        ...type(2.1, 7, (count) => (s.typed = count)),
        [3.2, aim('.enter')],
        [4, click(() => Object.assign(s, { section: 'shift', user: 'Luis' }))],
        [4.9, aim('.open-shift')],
        [6, click(() => Object.assign(s, { section: 'copy', shift: true, welcome: 'Luis', aim: undefined }))],
        [7.6, () => (s.welcome = undefined)],
      ],
    },
    {
      lasts: 6,
      beats: [
        [0.8, () => plug('kin', 'KINGSTON 32', 'Marta', 22, 29)],
        [0.8, say(`KINGSTON 32${t(' conectado')}`)],
        [2.4, () => plug('san', 'SANDISK 64', 'Marta', 41, 59)],
        [2.4, say(`SANDISK 64${t(' conectado')}`)],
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
            plug('hp', 'HP 128', 'Yoel', 73, 117);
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
            plug('ada', 'ADATA 16', 'Pedro', 9, 14);
            copy('ada', 'El faro azul', 1, 1, 12);
            charge('ada');
          },
        ],
        [1.8, () => (find('ada').state = 'off')],
        [1.8, say(`ADATA 16${t(' desconectado')}`)],
        [4.6, () => (find('ada').state = 'copy')],
        [4.6, say(`ADATA 16${t(' conectado')}`)],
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
            plug('lex', 'LEXAR 32', 'Carmen', 12, 29);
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
            plug('tos', 'TOSHIBA 16', '', 9, 14);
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
        [0, () => Object.assign(s, { section: 'home', user: 'Rosa', welcome: 'Rosa', aim: undefined })],
        [1.6, () => (s.welcome = undefined)],
        [2, aim('.card-money')],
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
    ['computers', 'monitor-smartphone', true],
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

  /** La hora del paso, la misma que se lee debajo. */
  const clock = () => notes[step].querySelector('time').textContent;

  function foot() {
    const live = s.targets.filter(({ state }) => state === 'copy');
    const total = live.reduce((sum, one) => sum + one.total, 0);
    const done = live.reduce((sum, one) => sum + one.done, 0);
    const queue = s.jobs.filter((job) => job.done < 1).length;
    return `<footer>${icon('copy')}<b>${live.length}</b>
      ${live.length > 0 ? `<span class="fill" style="--at:${(done / total) * 100}%"><i>${live.length * 41} MB/s</i><i>${size(done)}/${size(total)}</i></span>` : ''}
      ${icon('clapperboard')}<b>${queue}</b>${icon('hourglass')}
      <span class="end">${icon('cog')}</span><span>412 MB</span>${icon('memory-stick')}<span class="fill ram" style="--at:${live.length > 0 ? 38 : 6}%"><i>${live.length > 0 ? 310 : 48} MB/1 GB</i></span>
      ${icon('wallet')}<strong class="till">${money(s.cash)}</strong>${icon('pin', 'off')}<span>${clock()}</span></footer>`;
  }

  const COLORS = { idle: 'off', copy: 'copy', done: 'done', off: 'off' };

  /** Lo que se debe de un dispositivo, dicho como la app. */
  function dueOf(target) {
    const due = priceOf(target) - target.paid;
    if (target.total === 0) {
      return `<div class="price"><b>${money(0)}</b><small>${t('Nada todavía')}</small></div>`;
    }

    const [tone, text] =
      due > 0
        ? [target.state === 'done' ? 'pause' : 'error', t('Por cobrar')]
        : due < 0
          ? ['pause', `${money(-due)}${t(' a devolver')}`]
          : ['done', t('Cobrado')];
    return `<div class="price"><b>${money(priceOf(target))}</b><small class="${tone}">${text}</small></div>`;
  }

  function row(target) {
    const { id, name, client, free, room, state, done, total, season, first, title, outside = 0 } = target;
    const isIdle = total === 0;
    const at = isIdle ? (1 - free / room) * 100 : (done / total) * 100;
    const now = Math.min(total, Math.floor(done) + 1);
    const current = season > 0 ? `${title} ${season}x${String(first + now - 1).padStart(2, '0')}.mkv` : `${s.jobs[now - 1]?.name}.mp4`;
    const more = { idle: 'exFAT', copy: current, done: t('Terminado'), off: t('Desconectado: sigue solo al volver') }[state];
    const part = isIdle ? '' : `<span>${size(done)}/${size(total)}</span><span>${Math.floor(done)}/${total}</span>`;
    const space = `${size(free / GB - total)}${state === 'copy' ? ' final' : t(' libres')}`;
    const numbers = isIdle
      ? `<small>${free} GB${t(' libres')}${t(' de ')}${room} GB</small>`
      : `<small>${state === 'copy' ? '41 MB/s' : '—'}</small><small>${state === 'copy' ? left(total - done) : '—'}</small><b>${Math.floor(at)}%</b>`;
    return `<div class="row target ${s.picked.includes(id) ? 'picked' : ''} ${state === 'off' ? 'away' : ''}" data-k="${id}">
      ${icon('memory', COLORS[state])}
      <div class="grow"><div class="name"><b>${name}</b>${isIdle ? '' : `<small>${space}</small>`}${client ? `<span class="who ${isIdle ? 'guess' : ''}">${icon('user')}${client}</span>` : ''}${isIdle ? '' : '<small>exFAT</small>'}</div>
      <small>${part}${outside > 0 ? `<span class="pause">${files(outside)}${t(' por fuera de la app')}</span>` : `<span>${more}</span>`}</small></div>
      ${dueOf(target)}
      <div class="pace"><div>${numbers}</div><span class="bar ${isIdle ? 'used' : COLORS[state]}" style="--at:${at}%"></span></div></div>`;
  }

  function copyPage() {
    const live = s.targets.filter(({ state }) => state === 'copy');
    const titles = [...new Set(live.map(({ title }) => title))];
    const readers = titles.map((title) => {
      const mine = live.filter((one) => one.title === title);
      const at = (mine[0].done / mine[0].total) * 100;
      return `<div class="row target" data-k="r-${title}">${icon('eye', 'done')}<div class="grow"><div class="name"><b>${t('Catálogo')}</b><span class="chip">×1</span><small>→ ${mine.length} ${mine.length === 1 ? t('destino') : t('destinos')}</small></div>
        <small><span>${size(mine[0].done)}/${size(mine[0].total)}</span><span>${Math.floor(mine[0].done)}/${mine[0].total}</span></small></div><div class="pace"><div><small>${mine.length * 41} MB/s</small><b>${Math.floor(at)}%</b></div><span class="bar done" style="--at:${at}%"></span></div></div>`;
    });
    const empty = `<div class="empty">${icon('memory')}<b>${t('Conecta una memoria, un disco o un celular')}</b><small>${t('Aparece aquí solo.')}</small></div>`;
    return `<div class="tools"><span class="box">${icon('list')}<b>${s.targets.length}</b>${icon('chevron-down')}</span><span class="box">${icon('arrow-up-down')}${t('Llegada')}${icon('arrow-up')}${icon('chevron-down')}</span>
      <span class="end">${icon('search')}</span>${icon('copy')}${icon('star')}${icon('file')}${icon('rows-3')}</div>
      ${readers.length > 0 ? `<div class="head" data-k="hr">${icon('eye')}${t('Lectores')} ${readers.length}${icon('chevron-down')}</div>${readers.join('')}` : ''}
      ${s.targets.length > 0 ? `<div class="head" data-k="ht">${icon('send')}${t('Destinos')} ${s.targets.length}</div>${s.targets.map(row).join('')}` : empty}
      <div class="bottom">${icon('pause')}${icon('chevron-up')}${icon('x', 'error')}${icon('copy-plus')}${icon('list-video')}<span class="cut"></span>${icon('arrow-left-right')}${icon('users')}</div>`;
  }

  function convertPage() {
    const rows = s.jobs.map(({ name, done }, index) => {
      const isNow = s.isConverting && done < 1 && s.jobs.findIndex((job) => job.done < 1) === index;
      const [tone, sign, text] =
        done === 1
          ? ['done', 'check', isEnglish ? '7 min 24 sec' : '7 min 24 s']
          : isNow
            ? ['copy', 'zap', t('3,4×')]
            : ['queued', 'clock', t('En espera')];
      return `<div class="row job" data-k="${name}">${icon(sign, tone)}<div class="grow"><div class="name"><b>${name}.mp4</b><small>${t('Cualquier televisor')}</small></div>
        <small>4 GB → <b>${t('1,6 GB')}</b> <span class="done">−60 %</span></small></div>
        <div class="pace"><div>${isNow ? `<small>${text}</small><small>${Math.ceil((1 - done) * 7)}:20</small>` : `<small class="${tone}">${text}</small>`}${tone === 'queued' ? '' : `<b>${Math.floor(done * 100)}%</b>`}</div>
        ${tone === 'queued' ? '' : `<span class="bar ${tone}" style="--at:${done * 100}%"></span>`}</div></div>`;
    });
    const over = s.jobs.filter(({ done }) => done === 1).length;
    const now = s.isConverting && over < s.jobs.length ? 1 : 0;
    const counts = [
      [t('Todos'), s.jobs.length],
      [t('En proceso'), now],
      [t('En espera'), s.jobs.length - over - now],
      [t('Hechos'), over],
    ];
    const filters = counts
      .filter(([, count]) => count > 0)
      .map(([name, count], index) => `<span class="${index === 0 ? 'on' : ''}" data-k="${name}">${name}<small>${count}</small></span>`);
    const buttons = ['chevron-up', 'undo-2', 'pause', 'play', 'rotate-ccw', 'x', 'trash'].map((name) => icon(name, 'faint'));
    const saved = isEnglish ? `${over * 4} GB → ${(over * 1.6).toFixed(1)} GB` : `${over * 4} GB → ${(over * 1.6).toFixed(1).replace('.', ',')} GB`;
    return `<div class="tools"><span class="tabs"><span>${icon('clapperboard')}${t('Preparar')}</span><span class="on">${icon('list-video')}${t('Cola')}<span class="chip">${s.jobs.length}</span></span></span>
      <span class="end">${icon('file-down')}</span>${icon('file-up')}<span class="box">${icon('plus')}${t('Añadir')}${icon('chevron-down')}</span></div>
      <div class="tools low"><span class="filters">${filters.join('')}</span><span class="end"></span>${buttons.join('')}${icon('rows-3')}</div>
      <div class="head"><span>${t('Fichero')}</span><span class="end">${t('Estado')}</span></div>${rows.join('')}
      <div class="bottom">${icon('pause')}${icon('x', 'error')}<span class="cut"></span><small>${t('A la vez')}</small>${icon('minus')}<b>1</b>${icon('plus')}<small class="end">${over > 0 ? `${over}${t(over === 1 ? ' hecho' : ' hechos')} · ${saved}` : ''}</small>${icon('list-x', 'error')}</div>`;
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
    const collected = isEnglish ? 'Collected' : 'Cobrado';
    const card = (name, sign, value, note, tone = '') =>
      `<div class="stat ${sign === 'circle-dollar-sign' ? 'card-money' : ''}"><small>${name}${icon(sign)}</small><b>${value}</b><small class="${tone}">${note}</small></div>`;
    const panel = (name, body, note = '') => `<div class="panel"><div class="top-line"><b>${name}</b>${note}</div>${body}</div>`;
    const last = s.visits
      .slice(0, 5)
      .map(
        ({ name, client, count, outside, time }) =>
          `<div>${icon('memory')}<span>${name}</span>${client}<span class="end">${size(count + outside)}</span><small>${t('29 dic')}, ${hour(time)}</small></div>`,
      );
    const titles = [
      ['Valle de sal', 2],
      ['Norte', 1],
      ['El faro azul', 1],
      ['Verano claro', 1],
    ].map(([name, count]) => `<div class="rank" style="--at:${count * 50}%">${name}<b>${count}${t(count === 1 ? ' visita' : ' visitas')}</b></div>`);
    const bars = HOURS.map(
      ([name, now, usual]) =>
        `<span><i style="height:${usual * 2.5}%"></i><i class="now" style="height:${now * 2.5}%"></i><small>${hour(name)}</small></span>`,
    );
    const days = `<span class="filters"><span class="on">${t('Hoy')}</span><span>${t('14 días')}</span></span>`;
    return `<div class="home"><div><h3>${t('Buenas tardes, Rosa')}</h3><small>${t('Martes, 29 de diciembre')}</small></div>
      <div class="stats">${card(collected, 'circle-dollar-sign', money(s.cash), t('12 % más que otros días'), 'done')}${card(t('Visitas'), 'users', '6', t('Como siempre a esta hora'))}
      ${card(t('Copiado'), 'copy', '25 GB', t('8 % más que otros días'), 'done')}${card(isEnglish ? 'To collect' : 'Por cobrar', 'hand-coins', money(0), t('Nadie debe nada'))}</div>
      <div class="two"><div>${panel(collected, `<div class="chart">${bars.join('')}</div><div class="legend"><i class="now"></i>${t('Hoy')}<i></i>${t('Lo normal')}</div>`, days)}
      ${panel(t('Los últimos que pasaron'), `<div class="last">${last.join('')}</div>`)}</div>
      <div>${panel(t('Pide atención'), `<small>${t('Nada pendiente')}</small>`)}${panel(t('Ahora'), `<div class="idle"><small>${t('No se está copiando nada')}</small><span class="box">${icon('copy')}${t('Copiar')}</span></div>`)}
      ${panel(t('Lo más pedido'), titles.join(''), `<small>${t('Hoy')}</small>`)}</div></div></div>`;
  }

  function statsPage() {
    const rows = s.visits.map(
      ({ time, name, client, count, paid, outside }) => `<div class="row visit">
      <small>${hour(time)}</small>${icon('memory')}<span class="grow"><b>${name}</b> ${client}${outside > 0 ? ` <span class="outside pause">${outside}${t(' copiados por fuera de la app')}</span>` : ''}</span>
      <span>${count + outside}</span><span>${size(count + outside)}</span><b>${paid > 0 ? money(paid) : '—'}</b></div>`,
    );
    return `<div class="tools"><span class="tabs"><span>${icon('chart-column')}${t('Resumen')}</span><span class="on">${icon('users')}${t('Visitas')}</span><span>${icon('memory')}${t('Dispositivos')}</span><span>${icon('contact-round')}${t('Clientes')}</span>
      <span>${icon('clapperboard')}${t('Convertido')}</span><span>${icon('scale')}${t('Comparar')}</span><span>${icon('history')}${t('Registro')}</span></span></div>
      <div class="tools low">${icon('chevron-left')}<span class="box">${icon('calendar-days')}${t('Hoy')}${icon('chevron-down')}</span>${icon('chevron-right')}<small>${t('Mar, 29 dic 2026')}</small>
      <span class="filters end"><span class="on">${icon('copy')}${t('Copiado')}<small>${s.visits.length}</small></span><span>${icon('trash')}${t('Borrados')}<small>0</small></span></span>${icon('search')}${icon('download')}<span class="box">${icon('list-filter')}${t('Filtros')}</span></div>
      <div class="row visit top"><small>${t('Cuándo')}</small><span class="grow">${t('Dispositivo')}</span><span>${t('Ficheros')}</span><span>${t('Tamaño')}</span><span>${isEnglish ? 'Paid' : 'Cobrado'}</span></div>${rows.join('')}`;
  }

  /** El fondo de la entrada: las piezas de la marca (sitio, tamaño y cuánto color), flotando. */
  const WALL = [
    [-6, -20, 46, 30],
    [38, 4, 58, 18],
    [72, -28, 40, 34],
    [4, 52, 44, 21],
    [66, 58, 50, 28],
  ].map(
    ([x, y, width, level], piece) =>
      `<i style="left:${x}%;top:${y}%;width:${width}%;--level:${level}%;--every:${11 + piece * 2}s;--piece:${piece}"></i>`,
  );
  const wall = (turn) => `<div class="wall"><div style="--turn:${turn}">${WALL.join('')}</div></div>`;

  /** Las pantallas de entrar: arriba, el negocio y lo que se está haciendo; en medio, lo que se pide. */
  function accessPage(title, text, body, turn) {
    const live = s.targets.filter(({ state }) => state === 'copy').length;
    const queue = s.jobs.filter(({ done }) => done < 1).length;
    return `<div class="access">${wall(turn)}<div class="business">${mark}<b>Copias Luz</b><span class="end">${icon('copy')}<b>${live}</b>${icon('clapperboard')}<b>${queue}</b></span></div>
      <div class="asks"><h3 data-k="${title}">${title}</h3>${text ? `<p>${text}</p>` : ''}${body}</div>
      <span class="engine">${icon('github')}Xpress Engine<small>${t('código abierto')}</small>${icon('arrow-up-right')}</span></div>`;
  }

  function loginPage() {
    const one = (name, isAdmin) =>
      `<span class="one ${s.chosen && !isAdmin ? 'on' : ''}" data-k="${name.slice(0, 2).toUpperCase()}"><span class="piece"><b>${name.slice(0, 2).toUpperCase()}</b></span><span class="name">${name}${isAdmin ? icon('shield-check') : ''}</span></span>`;
    const pass = `<span class="field">${'•'.repeat(s.typed) || `<small>${t('Contraseña')}</small>`}</span><span class="enter">${icon('arrow-right')}</span>`;
    const body = `<div class="people">${one('Rosa', true)}${one('Luis', false)}</div><div class="pass">${s.chosen ? pass : ''}</div>
      <div class="now-is"><b>${clock()}</b>${t('Martes, 29 de diciembre')}</div>`;
    return accessPage(t(s.chosen ? 'Hola, Luis' : '¿Quién eres?'), '', body, s.chosen ? 0.5 : 0);
  }

  function shiftPage() {
    const body = `<div class="shift-card"><span class="box">${t('Entrar solo a mirar')}</span><span class="yes open-shift">${t('Abrir turno')}</span></div>`;
    return accessPage(t('¿Abrir tu turno?'), t('Lo que se copia y se cobra se apunta en el turno abierto.'), body, 0.5);
  }

  /** Al entrar: el saludo se deshace encima de la app. */
  const welcome = () => (s.welcome ? `<div class="welcome">${wall(0.5)}${mark}<b>${isEnglish ? 'Hi' : 'Hola'}, ${s.welcome}</b></div>` : '');

  // ─── Lo que sale encima ───

  const sheet = (title, text, body, yes, sign = '') =>
    `<div class="veil"><div class="sheet"><h4>${title}</h4>${text ? `<p>${text}</p>` : ''}${body}<span class="yes">${sign}${yes}</span></div></div>`;

  function account(target) {
    const due = priceOf(target) - target.paid;
    const isBack = due < 0;
    const cell = (name, value, tone = '') => `<span><small>${name}</small><b class="${tone}">${money(value)}</b></span>`;
    const body = `<div class="cells">${cell(t('Precio'), priceOf(target))}${cell(t('Cobrado'), target.paid)}${cell(t(isBack ? 'Por devolver' : 'Por cobrar'), Math.abs(due), 'pause')}</div><span class="field">$ <b>${Math.abs(due)}</b></span>`;
    const text = `${files(target.total)} · ${size(target.total)}${isBack ? t(' · salieron 3 ya cobrados') : ''}`;
    return sheet(`${icon('memory')}${target.name}`, text, body, t(isBack ? 'Devolver' : 'Cobrar'), icon('banknote'));
  }

  function goOn() {
    const count = s.by === 'Capítulos' ? 3 : Number(s.amount) / PER_FILE;
    const last = String(4 + count).padStart(2, '0');
    const tabs = ['Capítulos', 'GB', 'Dinero', 'Todos', 'Lo que quepa']
      .map((name) => `<span data-k="${name}" class="${name === s.by ? 'on' : ''}">${t(name)}</span>`)
      .join('');
    return `<div class="veil"><div class="sheet wide"><h4>${t('Continuar')}</h4><p>${t('Lo que sigue de cada cosa que se llevó por capítulos, buscado en tus discos.')}</p>
      <div class="by"><span class="tabs">${tabs}</span><span class="field small">${s.by === 'Dinero' ? '$ ' : ''}<b>${s.amount}</b></span></div>
      <div class="line">${icon('check', 'tick')}<div class="grow"><b>Norte</b> <small>${t('va por ')}2x04</small><br />${count > 0 ? `2x05 → 2x${last}` : '—'} <small>${t('Catálogo')}</small></div><small>${size(count)}</small></div>
      <div class="end-line"><small>${count}${t(' capítulos')} · ${size(count)}</small><b>${money(count * PER_FILE)}</b><span class="yes">${t('Copiar')}</span></div></div></div>`;
  }

  function over() {
    if (s.dialog === 'close') {
      const result = Number(s.counted) === s.cash ? `<span class="done">${icon('check')}${t('Cuadra')}</span>` : '<span>&nbsp;</span>';
      const body = `<div class="pair"><span>${t('Debería haber')}</span><b>${money(s.cash)}</b></div><span class="field">$ <b>${s.counted}</b></span>${result}`;
      return sheet(t('Cerrar el turno'), t('Cuenta el efectivo de la caja y escribe cuánto hay.'), body, t('Cerrar turno'));
    }

    return s.dialog === 'continue' ? goOn() : s.dialog ? account(find(s.dialog)) : '';
  }

  function menu() {
    if (s.menu === 'user') {
      return `<div class="menu" style="left:64px;top:44px"><span>${icon('key-round')}${t('Cambiar mi contraseña')}</span><span class="on">${icon('wallet')}${t('Cerrar mi turno')}</span></div>`;
    }

    return s.menu
      ? `<div class="menu" style="left:300px;top:128px"><span>${icon('pause')}${t('Pausar')}</span><span>${icon('copy-plus')}${t('Clonar la lista de')}</span><span class="on">${icon('list-video')}${t('Continuar')}</span><span>${icon('user')}${t('Cliente')}</span><span>${icon('circle-dollar-sign')}${t('Cobrar')}</span><span>${icon('eye')}${t('Ver por dentro')}</span></div>`
      : '';
  }

  const ACCESS = { login: loginPage, shift: shiftPage };
  const PAGES = { copy: copyPage, convert: convertPage, home: homePage, stats: statsPage };

  const view = () =>
    `${ACCESS[s.section] ? ACCESS[s.section]() : `${rail()}<main data-k="${s.section}">${PAGES[s.section]()}</main>${foot()}`}
    <span class="edge"></span>${menu()}${over()}${welcome()}${s.toast ? `<div class="note" data-k="${s.toast}">${icon('memory')}${s.toast}</div>` : ''}`;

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
    <div class="controls"><button type="button" class="prev" aria-label="${t('Paso anterior')}">${icon('skip-back')}</button><button type="button" class="toggle">${icon('play')}</button>
    <button type="button" class="next-step" aria-label="${t('Paso siguiente')}">${icon('skip-forward')}</button>
    <div class="track">${notes.map((note) => `<button type="button" title="${note.querySelector('time').textContent} · ${note.querySelector('b').textContent}"><i></i></button>`).join('')}</div></div>`;

  const part = (name) => day.querySelector(name);
  const [stage, screen, cursor, carry, toggle, big] = ['.stage', '.screen', '.cursor', '.carry', '.toggle', '.big'].map(part);
  const track = [...day.querySelectorAll('.track button')];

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
    screen.classList.toggle('is-still', !isOn);
    isResting &&= !isOn;
    before = undefined;
    big.hidden = !isResting;
    toggle.innerHTML = icon(isOn ? 'pause' : 'play');
    toggle.setAttribute('aria-label', t(isOn ? 'Pausar' : 'Seguir'));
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
