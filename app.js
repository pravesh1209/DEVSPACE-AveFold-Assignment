'use strict';

const profile = Object.freeze({
  name: 'Pravesh Sharma',
  role: 'Python Developer & AI Application Developer',
  skills: ['Python', 'FastAPI', 'PostgreSQL'],
  email: 'sharmapravesh793@gmail.com',
  github: 'https://github.com/pravesh1209',
  linkedin: 'https://www.linkedin.com/in/pravesh-sharma-50b7003b9/',
  introduction: 'I am a Computer Engineering student passionate about Python development, artificial intelligence and building practical software solutions. I enjoy solving problems, exploring emerging technologies and turning ideas into functional applications.',
  status: 'Open to Opportunities'
});

const byId = id => document.getElementById(id);
const root = document.documentElement;
const systemTheme = matchMedia('(prefers-color-scheme: light)');
let hasThemePreference = false;
try { hasThemePreference = ['light', 'dark'].includes(localStorage.getItem('devspace-theme')); } catch {}

function updateThemeControl() {
  const isDark = root.dataset.theme === 'dark';
  byId('theme-icon').textContent = isDark ? '☼' : '☾';
  byId('theme-toggle').setAttribute('aria-label', 'Switch to ' + (isDark ? 'light' : 'dark') + ' theme');
  byId('theme-toggle').title = 'Switch to ' + (isDark ? 'light' : 'dark') + ' theme';
}
byId('theme-toggle').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  hasThemePreference = true;
  try { localStorage.setItem('devspace-theme', root.dataset.theme); } catch {}
  updateThemeControl();
});
systemTheme.addEventListener('change', event => {
  if (!hasThemePreference) {
    root.dataset.theme = event.matches ? 'light' : 'dark';
    updateThemeControl();
  }
});
updateThemeControl();

const nav = byId('navigation');
const menuToggle = byId('menu-toggle');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menuToggle.firstElementChild.textContent = open ? '×' : '☰';
}
menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
matchMedia('(min-width: 768px)').addEventListener('change', event => {
  if (event.matches) setMenu(false);
});

const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
let scrollScheduled = false;
function updateActiveSection() {
  const marker = window.scrollY + Math.min(180, window.innerHeight * .3);
  let current = sections[0];
  for (const section of sections) {
    if (section.offsetTop <= marker) current = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  navLinks.forEach(link => {
    const active = link.hash === '#' + current.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollScheduled = false;
}
window.addEventListener('scroll', () => {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(updateActiveSection);
  }
}, { passive: true });
window.addEventListener('resize', updateActiveSection);
updateActiveSection();

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
function updateClock() {
  const now = new Date();
  byId('local-time').textContent = timeFormat.format(now);
  byId('local-date').textContent = dateFormat.format(now);
}
updateClock();
setInterval(updateClock, 1000);
byId('year').textContent = new Date().getFullYear();

let toastTimer;
function notify(message) {
  const toast = byId('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
}
async function copyEmail() {
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(profile.email);
    notify('Email copied to clipboard.');
  } catch {
    const field = document.createElement('textarea');
    field.value = profile.email;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    document.body.append(field);
    const previousFocus = document.activeElement;
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
    notify(copied ? 'Email copied to clipboard.' : 'Copy unavailable. Email: ' + profile.email);
  }
}
document.addEventListener('click', event => {
  if (event.target.closest('[data-copy-email]')) copyEmail();
});

byId('download-profile').addEventListener('click', () => {
  const content = [
    'DEVSPACE — Developer Profile', '', profile.name, profile.role,
    'Technical skills: ' + profile.skills.join(', '),
    'Email: ' + profile.email, 'GitHub: ' + profile.github,
    'LinkedIn: ' + profile.linkedin
  ].join('\n');
  try {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pravesh-sharma-profile.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Profile download started.');
  } catch {
    notify('Profile download is unavailable in this browser.');
  }
});

const output = byId('terminal-output');
const input = byId('terminal-input');
const history = [];
let historyIndex = 0;
const commandNames = ['whoami', 'skills', 'status', 'contact', 'help', 'clear'];

function printLine(text, className = 'terminal-result') {
  const line = document.createElement('p');
  line.className = className;
  line.textContent = text;
  output.append(line);
  output.scrollTop = output.scrollHeight;
}
function clearTerminal() {
  output.replaceChildren();
}
function runCommand(value) {
  const command = value.trim().toLowerCase();
  if (!command) return;
  history.push(value.trim());
  historyIndex = history.length;
  if (command === 'clear') {
    clearTerminal();
    return;
  }
  printLine('❯ ' + value.trim(), 'terminal-command');
  switch (command) {
    case 'whoami':
      printLine(profile.name + '\n' + profile.role + '\n' + profile.introduction);
      break;
    case 'skills':
      printLine(profile.skills.join('  ·  '));
      break;
    case 'status':
      printLine(profile.status);
      break;
    case 'contact': {
      printLine(profile.email);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'terminal-copy';
      button.dataset.copyEmail = '';
      button.textContent = 'Copy email';
      output.append(button);
      output.scrollTop = output.scrollHeight;
      break;
    }
    case 'help':
      printLine('Available commands: ' + commandNames.join(', '));
      break;
    default:
      printLine('Command not found. Type help to see available commands.');
  }
}
byId('terminal-form').addEventListener('submit', event => {
  event.preventDefault();
  runCommand(input.value);
  input.value = '';
});
input.addEventListener('keydown', event => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  historyIndex = event.key === 'ArrowUp'
    ? Math.max(0, historyIndex - 1) : Math.min(history.length, historyIndex + 1);
  input.value = history[historyIndex] || '';
});
document.querySelectorAll('[data-command]').forEach(button => {
  button.addEventListener('click', () => runCommand(button.dataset.command));
});
byId('clear-terminal').addEventListener('click', clearTerminal);

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .08 });
  document.querySelectorAll('.section .shell').forEach(element => {
    element.classList.add('reveal-ready');
    observer.observe(element);
  });
}
