'use strict';

const byId = id => document.getElementById(id);
const login = byId('login');
const passwordSetup = byId('password-setup');
const verify = byId('verify');
const board = byId('board');
const editor = byId('editor');
const form = byId('order-form');
const notice = byId('notice');
const statusNames = { in_progress: 'В работе', done: 'Выполнен', declined: 'Отказались' };
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });
const dates = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' });
const historyDates = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
let db, userId, factorId, editing;
let members = [], orders = [];
let invitation = ['invite', 'recovery'].includes(new URLSearchParams(location.hash.slice(1)).get('type'));

function data(result) {
  if (result.error) throw result.error;
  return result.data;
}

function screen(active) {
  for (const section of [login, passwordSetup, verify, board]) section.hidden = section !== active;
  if (active !== passwordSetup) passwordSetup.reset();
  byId('add').hidden = active !== board;
  byId('logout').hidden = !userId;
  if (active !== verify) {
    byId('qr').removeAttribute('src');
    byId('totp-secret').textContent = '';
    byId('setup').hidden = true;
    verify.reset();
  }
  if (active !== board) {
    orders = [];
    members = [];
    byId('orders').replaceChildren();
    if (editor.open) editor.close();
    form.reset();
    editing = null;
    byId('history-items').replaceChildren();
  }
}

async function openSession() {
  notice.textContent = '';
  const { session } = data(await db.auth.getSession());
  userId = session?.user.id;
  if (!userId) return screen(login);
  const member = data(await db.from('stack_members').select('active').eq('user_id', userId).maybeSingle());
  if (!member?.active) {
    screen(null);
    notice.textContent = 'У этого аккаунта нет доступа к заказам Stack.';
    return;
  }
  if (invitation) return screen(passwordSetup);
  const access = data(await db.auth.mfa.getAuthenticatorAssuranceLevel());
  if (access.currentLevel === 'aal2') {
    await loadBoard();
    screen(board);
    return;
  }
  const factors = data(await db.auth.mfa.listFactors());
  factorId = factors.totp[0]?.id;
  if (!factorId) {
    const factor = data(await db.auth.mfa.enroll({ factorType: 'totp', issuer: 'Stack' }));
    factorId = factor.id;
    byId('qr').src = factor.totp.qr_code;
    byId('totp-secret').textContent = factor.totp.secret;
    byId('setup').hidden = false;
  }
  screen(verify);
}

function submit(target, task, errorTarget, errorMessage) {
  target.addEventListener('submit', async event => {
    event.preventDefault();
    const button = target.querySelector('button:not([type="button"])');
    button.disabled = true;
    errorTarget.textContent = '';
    try {
      await task();
    } catch {
      if (!errorTarget.textContent) errorTarget.textContent = errorMessage;
    } finally {
      button.disabled = false;
    }
  });
}

submit(login, async () => {
  const credentials = new FormData(login);
  const { error } = await db.auth.signInWithPassword({
    email: credentials.get('email').trim(),
    password: credentials.get('password')
  });
  login.elements.password.value = '';
  if (error) {
    notice.textContent = error.status === 429 ? 'Слишком много попыток. Попробуйте позже.' : 'Войти не удалось. Проверьте почту и пароль.';
    return;
  }
  await openSession();
}, notice, 'Не удалось проверить доступ. Попробуйте ещё раз.');

submit(passwordSetup, async () => {
  data(await db.auth.updateUser({ password: passwordSetup.elements.new_password.value }));
  invitation = false;
  passwordSetup.reset();
  await openSession();
}, notice, 'Пароль не сохранён. Проверьте, что ссылка ещё действует.');

submit(verify, async () => {
  data(await db.auth.mfa.challengeAndVerify({ factorId, code: verify.elements.code.value }));
  await openSession();
}, notice, 'Код не принят или истёк. Введите новый код из приложения.');

byId('logout').addEventListener('click', async () => {
  const button = byId('logout');
  button.disabled = true;
  screen(null);
  try {
    data(await db.auth.signOut({ scope: 'local' }));
    userId = null;
    invitation = false;
    login.reset();
    screen(login);
    notice.textContent = '';
  } catch {
    notice.textContent = 'Выйти не удалось. Повторите попытку.';
  } finally {
    button.disabled = false;
  }
});

function options(select, people, emptyLabel) {
  const current = select.value;
  select.replaceChildren(new Option(emptyLabel, ''), ...people.map(person => new Option(person.display_name, person.user_id)));
  if ([...select.options].some(option => option.value === current)) select.value = current;
}

let loadVersion = 0;

async function loadBoard() {
  const version = ++loadVersion;
  const account = userId;
  const people = data(await db.from('stack_members').select('user_id,display_name,active').order('display_name'));
  if (!people.some(person => person.user_id === account && person.active)) {
    screen(null);
    throw new Error('Membership required');
  }
  const records = [];
  for (let start = 0; ; start += 200) {
    const batch = data(await db.from('stack_orders').select('*')
      .order('updated_at', { ascending: false }).order('id', { ascending: false }).range(start, start + 199));
    records.push(...batch);
    if (batch.length < 200) break;
  }
  if (userId !== account) throw new Error('Session changed');
  if (version !== loadVersion) return;
  members = people;
  orders = records;
  options(byId('filter-owner'), members, 'Все сотрудники');
  renderOrders();
}

function renderOrders() {
  const search = byId('search').value.trim().toLocaleLowerCase('ru');
  const status = byId('filter-status').value;
  const owner = byId('filter-owner').value;
  const matches = orders.filter(order => (!status || order.status === status) &&
    (!owner || order.assignee === owner) &&
    [order.title, order.client].some(value => value.toLocaleLowerCase('ru').includes(search)));
  const today = new Intl.DateTimeFormat('sv-SE').format(new Date());
  byId('orders').replaceChildren(...matches.map(order => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    const title = document.createElement('span');
    const client = document.createElement('small');
    const state = document.createElement('span');
    const assignee = document.createElement('small');
    const deadline = document.createElement('span');
    button.className = 'order';
    title.textContent = order.title;
    client.textContent = order.client;
    title.append(client);
    state.textContent = statusNames[order.status];
    assignee.textContent = members.find(person => person.user_id === order.assignee)?.display_name || 'Не назначен';
    state.append(assignee);
    deadline.className = 'deadline';
    if (order.due_date) deadline.textContent = dates.format(new Date(order.due_date + 'T12:00:00'));
    if (order.amount !== null) {
      const amount = document.createElement('small');
      amount.textContent = currency.format(order.amount);
      deadline.append(amount);
    }
    deadline.classList.toggle('overdue', order.status === 'in_progress' && Boolean(order.due_date && order.due_date < today));
    button.append(title, state, deadline);
    button.addEventListener('click', () => openEditor(order));
    row.append(button);
    return row;
  }));
  byId('count').textContent = matches.length ? 'Показано ' + matches.length + ' из ' + orders.length :
    orders.length ? 'По этим условиям заказов нет.' : 'Заказов пока нет. Нажмите «Новый заказ», чтобы добавить первый.';
}

byId('search').addEventListener('input', renderOrders);
byId('filter-status').addEventListener('change', renderOrders);
byId('filter-owner').addEventListener('change', renderOrders);
byId('reload').addEventListener('click', async () => {
  const button = byId('reload');
  button.disabled = true;
  notice.textContent = '';
  try { await loadBoard(); }
  catch { notice.textContent = 'Список не обновился. Проверьте подключение и доступ.'; }
  finally { button.disabled = false; }
});

let refreshing = false;
async function refreshVisibleBoard() {
  if (document.hidden || board.hidden || editor.open || refreshing || byId('reload').disabled) return;
  refreshing = true;
  try {
    await loadBoard();
    if (notice.textContent === 'Список не обновился. Нажмите «Обновить», чтобы повторить.') notice.textContent = '';
  } catch {
    if (!board.hidden) notice.textContent = 'Список не обновился. Нажмите «Обновить», чтобы повторить.';
  } finally {
    refreshing = false;
  }
}
setInterval(refreshVisibleBoard, 15000);
document.addEventListener('visibilitychange', refreshVisibleBoard);

function updateReason() {
  const declined = form.elements.status.value === 'declined';
  byId('reason').hidden = !declined;
  form.elements.decline_reason.required = declined;
}

async function openEditor(order) {
  editing = order;
  form.reset();
  options(form.elements.assignee, members.filter(person => person.active || person.user_id === order?.assignee), 'Не назначен');
  if (order) {
    for (const field of new FormData(form).keys()) form.elements[field].value = order[field] ?? '';
  } else form.elements.assignee.value = userId;
  updateReason();
  byId('editor-title').textContent = order ? 'Карточка заказа' : 'Новый заказ';
  byId('save-status').textContent = '';
  byId('history').open = false;
  byId('history').hidden = !order;
  byId('history-items').replaceChildren();
  editor.showModal();
  if (!order) return;
  const list = byId('history-items');
  list.textContent = 'Загружаем историю…';
  try {
    const history = data(await db.from('stack_order_history').select('actor_name,happened_at,old_status,new_status')
      .eq('order_id', order.id).order('id', { ascending: false }).limit(100));
    if (editing !== order || !editor.open) return;
    list.replaceChildren(...history.map(event => {
      const item = document.createElement('li');
      const action = !event.old_status ? 'создание заказа' : event.old_status === event.new_status ?
        'изменение карточки' : statusNames[event.old_status] + ' → ' + statusNames[event.new_status];
      item.textContent = historyDates.format(new Date(event.happened_at)) + ' · ' + event.actor_name + ' · ' + action;
      return item;
    }));
  } catch {
    if (editing === order && editor.open) list.textContent = 'История не загрузилась. Откройте карточку снова.';
  }
}

form.elements.status.addEventListener('change', updateReason);
byId('add').addEventListener('click', () => openEditor(null));
byId('close').addEventListener('click', () => editor.close());
editor.addEventListener('cancel', event => {
  if (form.querySelector('button:not([type="button"])').disabled) event.preventDefault();
});

submit(form, async () => {
  const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  if (!values.title || !values.client || (values.status === 'declined' && !values.decline_reason)) {
    byId('save-status').textContent = 'Заполните название, клиента и причину отказа, если выбран отказ.';
    return;
  }
  if (values.status !== 'declined') values.decline_reason = '';
  for (const key of ['assignee', 'due_date', 'amount']) values[key] ||= null;
  const current = editing;
  const close = byId('close');
  close.disabled = true;
  try {
    if (current) {
      const saved = data(await db.from('stack_orders').update(values)
        .eq('id', current.id).eq('updated_at', current.updated_at).select('id').maybeSingle());
      if (!saved) {
        byId('save-status').textContent = 'Карточка уже изменилась или доступ отозван. Скопируйте правки и обновите список.';
        return;
      }
    } else data(await db.from('stack_orders').insert(values));
    editor.close();
    if (values.status !== byId('filter-status').value) byId('filter-status').value = '';
    byId('search').value = '';
    byId('filter-owner').value = '';
    try {
      await loadBoard();
      notice.textContent = 'Заказ сохранён.';
    } catch { notice.textContent = 'Заказ сохранён. Список не обновился, нажмите «Обновить».'; }
  } finally {
    close.disabled = false;
  }
}, byId('save-status'), 'Заказ не сохранился. Проверьте подключение и повторите.');

async function start() {
  try {
    const response = await fetch('/assets/stack-orders-config-v1.json', { cache: 'no-store' });
    if (!response.ok || !window.supabase) throw new Error('Unavailable');
    const config = await response.json();
    db = window.supabase.createClient(config.url, config.key, {
      auth: { storage: sessionStorage, storageKey: 'stack-orders-session', detectSessionInUrl: invitation }
    });
    db.auth.onAuthStateChange(event => {
      if (event !== 'SIGNED_OUT') return;
      userId = null;
      invitation = false;
      login.reset();
      screen(login);
      notice.textContent = 'Войдите в панель.';
    });
    await openSession();
  } catch {
    screen(null);
    notice.textContent = 'Панель пока недоступна. Проверьте настройку входа или попробуйте позже.';
  }
}

start();
