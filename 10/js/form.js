import { isEscapeKey } from './util.js';

const HASHTAG_LIMIT = 5;
const HASHTAG_MAX_SYMBOLS = 20;
const COMMENT_MAX_SYMBOLS = 140;
const HASHTAG_REGEXP = new RegExp(
  `^#[a-zа-яё0-9]{1,${HASHTAG_MAX_SYMBOLS - 1}}$`,
  'i'
);

const VALIDATION_MESSAGES = {
  LIMIT_EXCEEDED: `Нельзя указать больше ${HASHTAG_LIMIT} хэш-тегов`,
  DUPLICATE_FOUND: 'Один и тот же хэш-тег не может быть использован дважды',
  BAD_FORMAT: 'Хэш-тег должен начинаться с # и включать только буквы и цифры (до 20 символов)',
  COMMENT_TOO_LONG: `Длина комментария не может превышать ${COMMENT_MAX_SYMBOLS} символов`,
};

const PRISTINE_SETTINGS = {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__item--invalid',
  successClass: 'img-upload__item--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'img-upload__error',
};

const pageBody = document.body;
const photoForm = document.querySelector('.img-upload__form');
const fileChooser = photoForm.querySelector('.img-upload__input');
const editorModal = photoForm.querySelector('.img-upload__overlay');
const closeButton = photoForm.querySelector('.img-upload__cancel');
const tagsInput = photoForm.querySelector('.text__hashtags');
const noteInput = photoForm.querySelector('.text__description');

const validator = new Pristine(photoForm, PRISTINE_SETTINGS);

const parseTags = (rawInput) => {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return [];
  }
  return cleaned.split(/\s+/);
};

const checkTagsLimit = (rawInput) => parseTags(rawInput).length <= HASHTAG_LIMIT;

const checkTagsPattern = (rawInput) => {
  const tags = parseTags(rawInput);
  for (let i = 0; i < tags.length; i += 1) {
    if (!HASHTAG_REGEXP.test(tags[i])) {
      return false;
    }
  }
  return true;
};

const checkTagsUniqueness = (rawInput) => {
  const normalized = parseTags(rawInput).map((item) => item.toLowerCase());
  const uniqueItems = new Set(normalized);
  return uniqueItems.size === normalized.length;
};

const checkCommentLength = (rawComment) => rawComment.length <= COMMENT_MAX_SYMBOLS;

validator.addValidator(
  tagsInput,
  checkTagsLimit,
  VALIDATION_MESSAGES.LIMIT_EXCEEDED,
  3,
  true
);

validator.addValidator(
  tagsInput,
  checkTagsUniqueness,
  VALIDATION_MESSAGES.DUPLICATE_FOUND,
  2,
  true
);

validator.addValidator(
  tagsInput,
  checkTagsPattern,
  VALIDATION_MESSAGES.BAD_FORMAT,
  1,
  true
);

validator.addValidator(
  noteInput,
  checkCommentLength,
  VALIDATION_MESSAGES.COMMENT_TOO_LONG
);

const closeEditorModal = () => {
  editorModal.classList.add('hidden');
  pageBody.classList.remove('modal-open');
  photoForm.reset();
  fileChooser.value = '';
  validator.reset();
  document.removeEventListener('keydown', handleEscapePress);
};

function handleEscapePress(event) {
  if (!isEscapeKey(event)) {
    return;
  }

  const isEditingText =
    document.activeElement === tagsInput ||
    document.activeElement === noteInput;

  if (!isEditingText) {
    event.preventDefault();
    closeEditorModal();
  }
}

const openEditorModal = () => {
  editorModal.classList.remove('hidden');
  pageBody.classList.add('modal-open');
  document.addEventListener('keydown', handleEscapePress);
};

const handleFileChange = () => {
  openEditorModal();
};

const handleCloseClick = () => {
  closeEditorModal();
};

const handleFormSubmit = (event) => {
  const isValid = validator.validate();
  if (!isValid) {
    event.preventDefault();
  }
};

fileChooser.addEventListener('change', handleFileChange);
closeButton.addEventListener('click', handleCloseClick);
photoForm.addEventListener('submit', handleFormSubmit);
