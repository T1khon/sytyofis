/* ==========================================================================
   landing.js — проверка формы обратной связи (лаб. 10)
   Bootstrap красит поля красным, когда у формы есть класс was-validated.
   Реальной отправки нет (в ТЗ её не требуется): после проверки показываем благодарность.
   ========================================================================== */

const feedbackForm = document.getElementById('feedback-form');
const feedbackOk = document.getElementById('feedback-ok');

feedbackForm.addEventListener('submit', function (event) {
  event.preventDefault();

  // checkValidity() — true, если все required-поля заполнены и email похож на email
  const valid = feedbackForm.checkValidity();
  feedbackForm.classList.add('was-validated');   // включаем подсветку ошибок Bootstrap
  feedbackOk.hidden = !valid;

  if (valid) {
    feedbackForm.reset();
    feedbackForm.classList.remove('was-validated');
  }
});
