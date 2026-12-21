const get = id => document.getElementById(id);
const price = get('price');
const fee = get('fee');
const modes = document.querySelectorAll('.switch button');
let percent = true;

function parseAmount(input) {
  const value = input.value.replace(/\s/g, '').replace(',', '.');
  if (!/^\d{1,9}(\.\d{0,2})?$/.test(value)) return null;
  return Math.round(Number(value) * 100);
}

function format(amount) {
  return (amount / 100).toLocaleString('ru-RU', {
    minimumFractionDigits: amount % 100 ? 2 : 0
  });
}

function update() {
  const cost = parseAmount(price);
  const rate = parseAmount(fee);
  let error = '';
  if (cost === null || rate === null) {
    if (price.value && fee.value) error = 'Введите до 9 цифр и до 2 знаков после запятой.';
  } else if (percent && rate > 10000) {
    error = 'Комиссия не может превышать 100 %.';
  } else if (!percent && rate > cost) {
    error = 'Комиссия превышает стоимость автомобиля.';
  }
  get('error').textContent = error;
  get('cost').textContent = cost === null ? '—' : format(cost) + ' ₽';
  const valid = !error && cost !== null && rate !== null;
  const charge = percent ? Math.round(cost * rate / 10000) : rate;
  get('charge').textContent = valid ? (charge ? '−' : '') + format(charge) + ' ₽' : '—';
  get('total').textContent = valid ? format(cost - charge) + ' ₽' : '—';
}

function setMode(next) {
  percent = next;
  modes[0].setAttribute('aria-pressed', percent);
  modes[1].setAttribute('aria-pressed', !percent);
  get('unit').textContent = percent ? '%' : '₽';
  fee.value = '';
  update();
}

modes.forEach((button, index) => {
  button.onclick = () => {
    if (percent !== (index === 0)) setMode(index === 0);
    fee.focus();
  };
});
for (const input of [price, fee]) {
  input.oninput = update;
  input.onblur = () => {
    const value = parseAmount(input);
    if (value !== null) input.value = format(value);
  };
}
get('reset').onclick = () => {
  price.value = '';
  setMode(true);
  price.focus();
};
update();
