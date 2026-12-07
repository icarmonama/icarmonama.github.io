const details = {
  stat: {
    kind: 'SHARED DATA MODEL', title: 'Stat',
    text: 'A plain C# class that stores a base value, an accumulated bonus, and a multiplier. Both the player and enemies reuse this calculation without inheriting from Stat.',
    api: ['GetValue()', 'AddBonus(value)', 'AddMultiplier(value)'],
    benefit: 'The calculation lives in one place, while each character keeps its own values.'
  },
  player: {
    kind: 'PLAYER COMPONENT', title: 'PlayerStats',
    text: 'A MonoBehaviour that manages the player’s Dictionary<StatType, Stat>. It exposes values such as health, damage, movement speed, dash, and critical-hit statistics to the other player components.',
    api: ['GetStat(type)', 'AddBonus(type, amount)', 'AddMultiplier(type, multiplier)'],
    benefit: 'Movement, combat, and health can read the same stat values while keeping their own responsibilities.'
  },
  enemy: {
    kind: 'ABSTRACT BASE CLASS', title: 'Enemy',
    text: 'The common foundation for enemies. It owns a stat dictionary, current health, damage handling, death, and shared movement helpers. Health bars and common attack logic are implemented at this level.',
    api: ['GetStat(type)', 'TakeDamage(amount)', 'Move()', 'Die()', 'CanAttack()', 'Attack()'],
    benefit: 'A change to common enemy systems can be reused by subclasses instead of copied into every enemy type.'
  },
  basic: {
    kind: 'ENEMY SUBCLASS', title: 'BasicEnemy',
    text: 'The basic melee enemy inherits from Enemy. Its update calls the shared implementation and triggers the inherited Attack() method, so the common damage and attack-frequency calculations remain in the base class.',
    api: ['BasicEnemy : Enemy', 'base.Update()', 'Attack()'],
    benefit: 'The subclass connects its behaviour to shared enemy systems. It does not need a separate copy of the health and stat calculations.'
  },
  ranged: {
    kind: 'ENEMY SUBCLASS', title: 'RangedEnemy',
    text: 'The ranged enemy also inherits from Enemy, keeping the shared enemy foundation while providing its own ranged behaviour. Its projectile damage integration and use of stat multipliers are still areas to refine.',
    api: ['RangedEnemy : Enemy'],
    benefit: 'Different enemy behaviours can share common health and stat systems while remaining separate implementations.'
  }
};

document.querySelectorAll('[data-node]').forEach(button => {
  button.addEventListener('click', () => {
    const info = details[button.dataset.node];
    document.querySelectorAll('[data-node]').forEach(node => {
      const active = node === button;
      node.classList.toggle('active', active);
      node.setAttribute('aria-pressed', String(active));
    });
    document.getElementById('detail-kind').textContent = info.kind;
    document.getElementById('detail-title').textContent = info.title;
    document.getElementById('detail-text').textContent = info.text;
    document.getElementById('detail-benefit').textContent = info.benefit;
    const list = document.getElementById('detail-api');
    list.replaceChildren(...info.api.map(method => {
      const item = document.createElement('code');
      item.textContent = method;
      return item;
    }));
  });
});

let bonus = 0;
let multiplier = 1;
const input = document.getElementById('stat-base');
const formatter = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
function renderStat() {
  const base = Math.max(0, Math.min(1000, Number(input.value) || 0));
  const value = (base + bonus) * multiplier;
  document.getElementById('stat-value').textContent = formatter.format(value);
  document.getElementById('stat-formula').textContent = `(${formatter.format(base)} + ${formatter.format(bonus)}) × ${formatter.format(multiplier)} = ${formatter.format(value)}`;
}
input.addEventListener('input', renderStat);
input.addEventListener('change', () => {
  input.value = Math.max(0, Math.min(1000, Number(input.value) || 0));
  renderStat();
});
document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.action === 'bonus') bonus += 5;
    if (button.dataset.action === 'multiplier') multiplier *= 1.2;
    if (button.dataset.action === 'reset') { bonus = 0; multiplier = 1; input.value = 10; }
    renderStat();
  });
});
