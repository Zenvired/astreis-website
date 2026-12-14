import { CelestialScene } from './celestial.js';
import { applySiteTheme } from './site-theme.js';

applySiteTheme();
const scene = new CelestialScene(document.querySelector('.celestial-scene'));
scene.setTheme('light');

const motionButton = document.querySelector('.motion-toggle');
function syncMotion() {
  motionButton.setAttribute('aria-pressed', String(scene.stopped));
  motionButton.disabled = scene.reduced;
  motionButton.querySelector('span').textContent = scene.reduced ? 'Reduced motion' : scene.paused ? 'Play animation' : 'Pause animation';
  motionButton.querySelector('use').setAttribute('href', scene.stopped ? '#i-play' : '#i-pause');
}
scene.onStateChange = syncMotion;
syncMotion();
motionButton.addEventListener('click', () => { scene.toggle(); syncMotion(); });

const screenshotDialog = document.querySelector('.screenshot-dialog');
const fullScreenshot = screenshotDialog.querySelector('img');
document.querySelectorAll('[data-preview]').forEach(button => button.addEventListener('click', () => {
  const source = button.classList.contains('screenshot-trigger')
    ? button.querySelector('img')
    : document.querySelector('.home-light');
  fullScreenshot.classList.toggle('astreis-capture', source.classList.contains('astreis-capture'));
  fullScreenshot.src = source.src;
  fullScreenshot.alt = source.alt;
  document.querySelector('#screenshot-title').textContent = `Astreis — ${button.dataset.preview === 'ai' ? 'AI chat' : button.dataset.preview.charAt(0).toUpperCase() + button.dataset.preview.slice(1)}`;
  screenshotDialog.showModal();
  document.body.classList.add('dialog-open');
}));
screenshotDialog.querySelector('.screenshot-close').addEventListener('click', () => screenshotDialog.close());
screenshotDialog.addEventListener('click', event => { if (event.target === screenshotDialog) {
  const bounds = screenshotDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) screenshotDialog.close();
} });
screenshotDialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));

const tabs = [...document.querySelectorAll('.feature-tabs [role="tab"]')];
function selectTab(tab, focus = false) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();

}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const directions = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (event.key in directions) { event.preventDefault(); selectTab(tabs[directions[event.key]], true); }
  });
});

const platformPicker = document.querySelector('[data-platform-tabs]');
const platformTabs = [...platformPicker.querySelectorAll('a')];
const platformPanels = platformTabs.map(tab => document.getElementById(tab.hash.slice(1)));

function selectPlatform(index) {
  platformTabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    platformPanels[position].hidden = !selected;
  });
}

function selectLinkedPlatform(shouldScroll) {
  const target = document.getElementById(location.hash.slice(1));
  const index = target ? platformPanels.findIndex(panel => panel.contains(target)) : -1;
  if (index === -1 && location.hash && location.hash !== '#download') return;
  selectPlatform(index === -1 ? 0 : index);
  if (shouldScroll && index !== -1) {
    const destination = target === platformPanels[index] ? platformPicker : target;
    destination.scrollIntoView({ behavior: 'instant' });
  }
}

function activatePlatform(index) {
  const tab = platformTabs[index];
  if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
  selectPlatform(index);
  tab.focus();
}

platformPicker.setAttribute('role', 'tablist');
platformTabs.forEach((tab, index) => {
  const panel = platformPanels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  tab.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activatePlatform(index);
  });
  tab.addEventListener('keydown', event => {
    const destinations = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1, ' ': index };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    activatePlatform(destinations[event.key]);
  });
});
selectPlatform(0);
selectLinkedPlatform(true);
window.addEventListener('hashchange', () => selectLinkedPlatform(true));

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#mobile-nav');
function setMenuOpen(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation`);
}
menuButton.addEventListener('click', () => setMenuOpen(menu.hidden));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenuOpen(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.hidden && !menu.contains(event.target) && !menuButton.contains(event.target)) {
    setMenuOpen(false);
  }
});
matchMedia('(min-width: 761px)').addEventListener('change', event => {
  if (event.matches) setMenuOpen(false);
});

let toastTimer;
function toast(message) {
  const node = document.querySelector('.toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 3000);
}
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const command = button.dataset.copy;
  try {
    await navigator.clipboard.writeText(command);
    toast('Installation command copied.');
  } catch {
    const code = button.previousElementSibling;
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    toast('Command selected. Press Ctrl+C or ⌘C to copy.');
  }
}));

// Load YouTube only after an explicit play action.
const trailerPlay = document.querySelector('.trailer-play');
trailerPlay?.addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/domnL69Yfew?autoplay=1&rel=0';
  frame.title = 'Astreis official trailer';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  trailerPlay.replaceWith(frame);
  frame.focus();
});
