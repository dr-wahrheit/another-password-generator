// load styles
import '../styles/style.scss';

// load sitemap & robots
const sitemap = require('../../sitemap.xml');
const robots = require('../../robots.txt');

// load images
import '../images/favicon.ico';
import '../images/favicon.png';
import '../images/share.png';

import Password, {
  NUMBERS,
  LOWERCASE,
  UPPERCASE,
  SPECIAL_CHARACTERS,
  // SIMILAR_CHARS,
} from './genearators/password'
import Passphrase, { PASSPHRASE_WORDLIST } from './genearators/passphrase'
import { PrivacyManager } from './privacy.js'

// Privacy Mode Bootstrap
function initPrivacyMode() {
  let on = false;
  try {
    on = localStorage.getItem('apg_privacy') === '1';
  } catch (e) { }

  window.__APG_PRIVACY__ = on;
  if (on) document.documentElement.classList.add('apg-privacy');
}

// Conditional Analytics Loading
function loadAnalytics() {
  if (window.__APG_PRIVACY__) return;

  // Cookie Script
  const s1 = document.createElement('script');
  s1.type = 'text/javascript';
  s1.charset = 'UTF-8';
  s1.src = 'https://cdn.cookie-script.com/s/2d57038b0f2ca896ea0cdd9216ae0643.js';
  document.head.appendChild(s1);

  // Simple Analytics
  const s2 = document.createElement('script');
  s2.async = true;
  s2.src = 'https://scripts.simpleanalyticscdn.com/latest.js';
  document.head.appendChild(s2);
}

function loadWebFonts() {
  if (window.__APG_PRIVACY__) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap';
  l.id = 'webfonts';
  document.head.appendChild(l);
}

let availableChars = [];

const bodydEl = document.getElementsByTagName('body')[0];
const pwdGeneratedEl = document.getElementById('pwd-generated');
const notificationEl = document.getElementById('notification');
const actionRedoEl = document.getElementById('action-redo');
const actionCopyToClipboardEl = document.getElementById('action-copy-to-clipboard');
const notificationDeleteBtnEl = document.querySelector('.notification button.delete');
const settingsPasswordLengthRangeEl = document.getElementById('settings-password-length-range');
const settingsPassphraseLengthRangeEl = document.getElementById('settings-passphrase-length-range');
const settingsPasswordLengthEl = document.getElementById('settings-password-length');
const pwdContainerEl = document.getElementById('pwd-container');
const settingsPassphraseSeparatorEl = document.getElementById('settings-passphrase-separator');
const settingsPassphraseLengthEl = document.getElementById('settings-passphrase-length');
const pwdGeneratedStrengthEl = document.getElementById('pwd-strength');
const pwdGeneratedStrengthTagBoxEl = document.getElementById('pwd-strength-tagbox');
const pwdGeneratedStrengthTagEl = document.getElementById('pwd-strength-tag');
const pwdGeneratedStrengthCracktimeEl = document.getElementById('pwd-strength-cracktime');
const settingsAllowNumbersEl = document.getElementById('settings-allow-numbers');
const settingsPassphraseCapitalizeEl = document.getElementById('settings-passphrase-capitalize');
const settingsPassphraseIncludeNumbersEl = document.getElementById('settings-passphrase-include-numbers');
const settingsAllowUppercaseEl = document.getElementById('settings-allow-uppercase');
const settingsAllowLowercaseEl = document.getElementById('settings-allow-lowercase');
const settingsAllowSymbolsEl = document.getElementById('settings-allow-symbols');
const settingsExcludeDuplicateEl = document.getElementById('settings-exclude-duplicate-characters');
const settingsExcludeSimilarEl = document.getElementById('settings-exclude-similar-characters');


function getPasswordLength() {
  const length = settingsPasswordLengthEl.value;
  try {
    return parseInt(length || settingsPasswordLengthEl.getAttribute('placeholder'));
  } catch (err) {
    console.error('error', e);
  }
  return 0;
}

function getPassphraseLength() {
  const length = settingsPassphraseLengthEl.value;
  try {
    return parseInt(length || settingsPassphraseLengthEl.getAttribute('placeholder'));
  } catch (err) {
    console.error('error', e);
  }
  return 0;
}

function getPassphraseSeparator() {
  const separator = settingsPassphraseSeparatorEl.value;
  try {
    return separator || settingsPassphraseSeparatorEl.getAttribute('placeholder');
  } catch (err) {
    console.error('error', e);
  }
  return '-';
}

function validateAvailableCharsLength() {
  if (availableChars.length === 0) {
    actionRedoEl.classList.add('is-invisible');
    return;
  }
  actionRedoEl.classList.remove('is-invisible');
}

function updateAvailableChars() {
  console.time('updateAvailableChars');
  availableChars = new Set();

  if (settingsAllowNumbersEl.checked) availableChars = new Set([...availableChars, ...NUMBERS]);
  if (settingsAllowUppercaseEl.checked) availableChars = new Set([...availableChars, ...UPPERCASE]);
  if (settingsAllowLowercaseEl.checked) availableChars = new Set([...availableChars, ...LOWERCASE]);
  if (settingsAllowSymbolsEl.checked) availableChars = new Set([...availableChars, ...SPECIAL_CHARACTERS]);

  validateAvailableCharsLength();
  console.timeEnd('updateAvailableChars');
}

function showNotification() {
  notificationEl.classList.remove('is-invisible');
  setTimeout(() => {
    notificationEl.classList.add('is-invisible');
  }, 5000);
}

async function copyToClipboard() {
  try {
    actionCopyToClipboardEl.classList.add('copied');
    setTimeout(() => actionCopyToClipboardEl.classList.remove('copied'), 320);

    await navigator.clipboard.writeText(pwdGeneratedEl.innerText);

    if (window.sa_loaded) {
      window.sa_event("password_copied");
    }
    showNotification();
  } catch (err) {
    console.error('Error copying text: ', err);
  }
}

async function createPassword() {
  if (availableChars.size === 0) {
    return {
      password: '',
      strength: { score: 0, crackTime: '0 seconds', feedback: { warning: 'No characters selected' } },
    };
  }
  const passwordLength = getPasswordLength();
  const generator = new Password(availableChars, passwordLength);
  return await generator.generate();
}

async function createPassphrase() {
  const passphraseLength = getPassphraseLength();
  const separator = getPassphraseSeparator();
  const capitalize = settingsPassphraseCapitalizeEl.checked;
  const includeNumbers = settingsPassphraseIncludeNumbersEl.checked;
  const generator = new Passphrase(PASSPHRASE_WORDLIST, passphraseLength, separator, includeNumbers, capitalize);
  return await generator.generate();
}

function updatePasswordSettings() {
  const pwdMode = document.querySelector('input[name="pwd-mode"]:checked').value;
  switch (pwdMode) {
    case 'easy-to-read': {
      settingsExcludeSimilarEl.checked = true;
      settingsExcludeDuplicateEl.checked = false;

      settingsAllowNumbersEl.checked = false;
      settingsAllowUppercaseEl.checked = true;
      settingsAllowLowercaseEl.checked = true;
      settingsAllowSymbolsEl.checked = false;
      break;
    }
    case 'easy-to-say': {
      settingsExcludeSimilarEl.checked = false;
      settingsExcludeDuplicateEl.checked = false;

      settingsAllowNumbersEl.checked = false;
      settingsAllowUppercaseEl.checked = true;
      settingsAllowLowercaseEl.checked = true;
      settingsAllowSymbolsEl.checked = false;
      break;
    }
    case 'all-characters':
    default: {
      settingsExcludeSimilarEl.checked = false;
      settingsExcludeDuplicateEl.checked = false;

      settingsAllowNumbersEl.checked = true;
      settingsAllowUppercaseEl.checked = true;
      settingsAllowLowercaseEl.checked = true;
      settingsAllowSymbolsEl.checked = true;
      break;
    }
  }
  updateAvailableChars();
}

function setStrength(strength) {
  bodydEl.classList.remove(
    'is-danger',
    'is-warning',
    'is-info',
    'is-success',
  );
  pwdGeneratedStrengthEl.classList.remove(
    'is-danger',
    'is-warning',
    'is-info',
    'is-success',
  );
  pwdContainerEl.classList.remove(
    'is-danger',
    'is-warning',
    'is-info',
    'is-success',
  );
  settingsPasswordLengthRangeEl.classList.remove(
    'is-danger',
    'is-warning',
    'is-info',
    'is-success',
  );
  pwdGeneratedStrengthTagBoxEl.classList.remove(
    'has-background-danger',
    'has-background-warning',
    'has-background-info',
    'has-background-success',
    'has-text-danger-light',
    'has-text-warning-dark',
    'has-text-info-light',
    'has-text-success-light'
  );

  const { score, crackTime, feedback } = strength;

  pwdGeneratedStrengthCracktimeEl.innerHTML = crackTime;

  if (score === 0 || score === 1) {
    // Molto debole
    bodydEl.classList.add('is-danger');
    pwdContainerEl.classList.add('is-danger');
    pwdGeneratedStrengthEl.classList.add('is-danger');
    settingsPasswordLengthRangeEl.classList.add('is-danger');
    pwdGeneratedStrengthTagBoxEl.classList.add('has-background-danger', 'has-text-danger-light');
    pwdGeneratedStrengthTagEl.innerText = feedback.warning || 'Too easy to guess';
  } else if (score === 2) {
    // Debole
    bodydEl.classList.add('is-warning');
    pwdContainerEl.classList.add('is-warning');
    pwdGeneratedStrengthEl.classList.add('is-warning');
    settingsPasswordLengthRangeEl.classList.add('is-warning');
    pwdGeneratedStrengthTagBoxEl.classList.add('has-background-warning', 'has-text-warning-dark');
    pwdGeneratedStrengthTagEl.innerText = feedback.warning || 'At risk of being compromised';
  } else if (score === 3) {
    // Buona
    bodydEl.classList.add('is-info');
    pwdContainerEl.classList.add('is-info');
    pwdGeneratedStrengthEl.classList.add('is-info');
    settingsPasswordLengthRangeEl.classList.add('is-info');
    pwdGeneratedStrengthTagBoxEl.classList.add('has-background-info', 'has-text-info-light');
    pwdGeneratedStrengthTagEl.innerText = 'Secure for normal use';
  } else {
    // Molto sicura (score === 4)
    bodydEl.classList.add('is-success');
    pwdContainerEl.classList.add('is-success');
    pwdGeneratedStrengthEl.classList.add('is-success');
    settingsPasswordLengthRangeEl.classList.add('is-success');
    pwdGeneratedStrengthTagBoxEl.classList.add('has-background-success', 'has-text-success-light');
    pwdGeneratedStrengthTagEl.innerText = 'Protects against hacking attempts';
  }
}

function togglePwdType(event) {
  if (event.target.parentElement.classList.contains('is-active')) {
    return;
  }

  document.querySelectorAll('#pwd-type-selector-tab li a').forEach(el => el.parentElement.classList.remove('is-active'));
  const type = event.target.getAttribute('data-type');
  document.querySelectorAll('.settings').forEach(el => {
    if (!el.classList.contains('is-hidden')) {
      el.classList.add('is-hidden')
    }
  });
  document.getElementById(`${type}-settings`).classList.remove('is-hidden');
  event.target.parentElement.classList.add('is-active');

  handlePasswordCreation().catch(console.error);
}

// Funzione che riavvia le animazioni in modo affidabile
function highlightGeneratedPassword() {
  pwdGeneratedEl.classList.remove('is-blink');
  // forza un reflow per ri-triggerare le animazioni
  void pwdGeneratedEl.offsetWidth;
  pwdGeneratedEl.classList.add('is-blink');

  // ripristina lo stato finale (riporta il colore normale)
  pwdGeneratedEl.addEventListener('animationend', () => {
    pwdGeneratedEl.classList.remove('is-blink');
  }, { once: true });
}

function bindEvents() {
  settingsPasswordLengthRangeEl.addEventListener('input', () => {
    settingsPasswordLengthEl.value = settingsPasswordLengthRangeEl.value;
    handlePasswordCreation().catch(console.error);
  });
  settingsPassphraseLengthRangeEl.addEventListener('input', () => {
    settingsPassphraseLengthEl.value = settingsPassphraseLengthRangeEl.value;
    handlePasswordCreation().catch(console.error);
  });
  settingsPassphraseSeparatorEl.addEventListener('keyup', () => {
    handlePasswordCreation().catch(console.error);
  });

  settingsPasswordLengthEl.addEventListener('change', () => {
    if (settingsPasswordLengthEl.value < 1) {
      settingsPasswordLengthEl.value = 1;
    }
    if (settingsPasswordLengthEl.value > 256) {
      settingsPasswordLengthEl.value = 256;
    }
    settingsPasswordLengthRangeEl.value = settingsPasswordLengthEl.value;
    handlePasswordCreation().catch(console.error);
  });

  notificationDeleteBtnEl.addEventListener('click', () => {
    notificationEl.classList.add('is-invisible');
  });

  actionRedoEl.addEventListener('click', () => handlePasswordCreation().catch(console.error));

  actionCopyToClipboardEl.addEventListener('click', copyToClipboard);

  for (let el of document.getElementsByClassName('setting-element')) {
    el.addEventListener('change', () => {
      updateAvailableChars();
      handlePasswordCreation().catch(console.error);
    });
  }

  for (let el of document.getElementsByClassName('setting-pwd-mode')) {
    el.addEventListener('change', () => {
      updatePasswordSettings()
      handlePasswordCreation().catch(console.error);
    });
  }

  document.querySelectorAll('#pwd-type-selector-tab li a').forEach((el) => {
    el.addEventListener('click', togglePwdType);
  });

  // 1) Trigger su cambio contenuto (qualsiasi cosa scriva il generatore)
  let last = '';
  const mo = new MutationObserver(() => {
    const t = pwdGeneratedEl.textContent || '';
    if (t && t !== last) { last = t; highlightGeneratedPassword(); }
  });
  mo.observe(pwdGeneratedEl, { childList: true, characterData: true, subtree: true });

  // 2) Trigger anche al click su Refresh (bonus)
  // const redo = document.getElementById('action-redo');
  actionRedoEl.addEventListener('click', highlightGeneratedPassword);
}

function writeWellcomeMessage() {
  const wellcomeMessageSettings = 'color:#3e8ed0; font-size: 16px; font-weight: 700; font-family: monospace';
  console.info('%c⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀', wellcomeMessageSettings);
  console.info('%c⠀⠀⠀ Welcome to the developer vault!.                     ⠀⠀⠀', wellcomeMessageSettings);
  console.info('%c⠀⠀⠀ Top secret password generation happens here...       ⠀⠀⠀', wellcomeMessageSettings);
  console.info('%c⠀⠀⠀ Mostly. ^_^                                          ⠀⠀⠀', wellcomeMessageSettings);
  console.info('%c⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀ ⠀⠀⠀', wellcomeMessageSettings);
}

function displayPage() {
  document.body.style = 'display: auto';
  document.body.classList.remove('is-invisible')
}

async function handlePasswordCreation() {
  actionRedoEl.classList.add('spin');
  setTimeout(() => actionRedoEl.classList.remove('spin'), 480);

  try {
    if (document.querySelector('#pwd-type-selector-tab li.is-active a').getAttribute('data-type') === 'passphrase') {
      const { passphrase, strength } = await createPassphrase();
      pwdGeneratedEl.innerHTML = passphrase;
      setStrength(strength);
      return;
    }

    const { password, strength } = await createPassword();
    pwdGeneratedEl.innerHTML = password;
    setStrength(strength);
  } catch (error) {
    console.error('Error generating password:', error);
    pwdGeneratedEl.innerHTML = 'Error generating password';
  }
}

function initalizePageElements() {
  document.getElementById('settings-allow-symbols-list').innerHTML = Array.from(SPECIAL_CHARACTERS).map((el) =>
    String.fromCharCode(el)
  );
}

// Init
function init() {
  // Initialize Privacy Mode first
  initPrivacyMode();

  // Load external resources if privacy is OFF
  if (!window.__APG_PRIVACY__) {
    loadAnalytics();
    loadWebFonts();
  }

  // Initialize Privacy Manager
  const _privacyManager = new PrivacyManager();

  writeWellcomeMessage();

  bindEvents();
  initalizePageElements();

  // Update the AvailableChars array based on the html default
  // and create the first password
  updateAvailableChars();
  handlePasswordCreation().catch(console.error);

  // Show content only when page is loaded
  displayPage();
}

window.onload = init;
