/* ==========================================================================
   notify.js — ВСПЛЫВАЮЩЕЕ УВЕДОМЛЕНИЕ (лаб. 6, 8)
   showNotification(текст, функцияПослеЗакрытия) создаёт окно НА ЛЕТУ и удаляет его по кнопке «Окей».
   ========================================================================== */

function showNotification(text, onClose) {
  // затемнённая подложка на весь экран (в CSS: position: fixed + flex-центрирование)
  const overlay = document.createElement('div');
  overlay.className = 'notification-overlay';

  const box = document.createElement('div');
  box.className = 'notification';
  box.setAttribute('role', 'alertdialog');

  const message = document.createElement('p');
  message.className = 'notification-text';
  message.textContent = text;

  const button = document.createElement('button');
  button.className = 'notification-button';
  button.type = 'button';
  button.textContent = 'Окей 👌';

  // ★ [ТЗ] по нажатию на кнопку уведомление исчезает
  button.addEventListener('click', function () {
    overlay.remove();
    if (typeof onClose === 'function') {
      onClose();   // необязательное действие после закрытия
    }
  });

  box.append(message, button);
  overlay.append(box);
  document.body.append(overlay);
  button.focus();
}
