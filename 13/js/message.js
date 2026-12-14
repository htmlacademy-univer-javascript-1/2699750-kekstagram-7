
import { isEscapeKey } from './util.js';

const successTemplate = document.querySelector('#success').content;
const errorTemplate = document.querySelector('#error').content;

let openedMessage = null;

const closeMessage = () => {
  if (!openedMessage) {
    return;
  }

  openedMessage.remove();
  openedMessage = null;

  document.removeEventListener('keydown', onDocumentKeydown);
  document.removeEventListener('click', onDocumentClick);
};

function onDocumentKeydown(evt) {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeMessage();
  }
}

function onDocumentClick(evt) {
  if (
    evt.target === openedMessage ||
    evt.target.matches('.success__button, .error__button')
  ) {
    closeMessage();
  }
}

const showMessage = (template) => {
  closeMessage();

  const messageElement = template.cloneNode(true);
  openedMessage = messageElement.firstElementChild;

  document.body.append(openedMessage);

  document.addEventListener('keydown', onDocumentKeydown);
  document.addEventListener('click', onDocumentClick);
};

const showSuccessMessage = () => {
  showMessage(successTemplate);
};

const showErrorMessage = () => {
  showMessage(errorTemplate);
};

export { showSuccessMessage, showErrorMessage };
