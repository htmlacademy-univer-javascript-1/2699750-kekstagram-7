import { isEscapeKey } from './util.js';
import { uploadPhoto } from './api.js';
import { showSuccessMessage, showErrorMessage } from './message.js';

const DEFAULT_PREVIEW_SRC = 'img/upload-default-image.jpg';
const DEFAULT_SCALE = 100;
const DEFAULT_EFFECT = 'none';
const HASHTAG_LIMIT = 5;
const HASHTAG_MAX_SYMBOLS = 20;
const COMMENT_MAX_SYMBOLS = 140;
const HASHTAG_REGEXP = new RegExp(
  `^#[a-zа-яё0-9]{1,${HASHTAG_MAX_SYMBOLS - 1}}$`,
  'i'
);

const MESSAGE_SELECTOR = '.error, .success';
const EFFECT_INPUT_SELECTOR = 'input[name="effect"]';
const EFFECT_PREVIEW_SELECTOR = '.effects__preview';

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

const SCALE_MIN = 25;
const SCALE_MAX = 100;
const SCALE_STEP = 25;

const EFFECTS = {
  [DEFAULT_EFFECT]: {
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    filter: () => '',
  },
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    filter: (value) => `grayscale(${value})`,
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    filter: (value) => `sepia(${value})`,
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    filter: (value) => `invert(${value}%)`,
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    start: 3,
    filter: (value) => `blur(${value}px)`,
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    start: 3,
    filter: (value) => `brightness(${value})`,
  },
};

const pageBodyElement = document.body;
const photoFormElement = document.querySelector('.img-upload__form');
const fileChooserElement = photoFormElement.querySelector('.img-upload__input');
const editorModalElement = photoFormElement.querySelector('.img-upload__overlay');
const closeButtonElement = photoFormElement.querySelector('.img-upload__cancel');
const tagsInputElement = photoFormElement.querySelector('.text__hashtags');
const noteInputElement = photoFormElement.querySelector('.text__description');
const scaleSmallerButtonElement = photoFormElement.querySelector('.scale__control--smaller');
const scaleBiggerButtonElement = photoFormElement.querySelector('.scale__control--bigger');
const scaleValueInputElement = photoFormElement.querySelector('.scale__control--value');
const previewImageElement = photoFormElement.querySelector('.img-upload__preview img');
const effectsListElement = photoFormElement.querySelector('.effects__list');
const effectLevelContainerElement = photoFormElement.querySelector('.img-upload__effect-level');
const effectLevelSliderElement = photoFormElement.querySelector('.effect-level__slider');
const effectLevelValueElement = photoFormElement.querySelector('.effect-level__value');
const submitButtonElement = photoFormElement.querySelector('.img-upload__submit');
const effectPreviewElements = document.querySelectorAll(EFFECT_PREVIEW_SELECTOR);

let previewUrl = null;
let currentEffect = DEFAULT_EFFECT;

const validator = new Pristine(photoFormElement, PRISTINE_SETTINGS);

const parseTags = (rawInput) => {
  const cleaned = rawInput.trim();

  if (!cleaned) {
    return [];
  }

  return cleaned.split(/\s+/);
};

const checkTagsLimit = (rawInput) =>
  parseTags(rawInput).length <= HASHTAG_LIMIT;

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

const checkCommentLength = (rawComment) =>
  rawComment.length <= COMMENT_MAX_SYMBOLS;

validator.addValidator(
  tagsInputElement,
  checkTagsLimit,
  VALIDATION_MESSAGES.LIMIT_EXCEEDED,
  3,
  true
);

validator.addValidator(
  tagsInputElement,
  checkTagsUniqueness,
  VALIDATION_MESSAGES.DUPLICATE_FOUND,
  2,
  true
);

validator.addValidator(
  tagsInputElement,
  checkTagsPattern,
  VALIDATION_MESSAGES.BAD_FORMAT,
  1,
  true
);

validator.addValidator(
  noteInputElement,
  checkCommentLength,
  VALIDATION_MESSAGES.COMMENT_TOO_LONG
);

const clearPreviewUrl = () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
};

const getCurrentScale = () => parseInt(scaleValueInputElement.value, 10);

const changeScale = (value) => {
  const scale = Math.min(SCALE_MAX, Math.max(SCALE_MIN, value));

  scaleValueInputElement.value = `${scale}%`;
  previewImageElement.style.transform = `scale(${scale / 100})`;
};

const onScaleSmallerButtonClick = () => {
  changeScale(getCurrentScale() - SCALE_STEP);
};

const onScaleBiggerButtonClick = () => {
  changeScale(getCurrentScale() + SCALE_STEP);
};

const applyEffect = (value) => {
  const effect = EFFECTS[currentEffect];

  effectLevelValueElement.value = value;
  previewImageElement.style.filter = effect.filter(value);
};

const resetEffect = () => {
  currentEffect = DEFAULT_EFFECT;
  effectLevelContainerElement.classList.add('hidden');
  previewImageElement.style.filter = '';

  effectLevelSliderElement.noUiSlider.set(EFFECTS[DEFAULT_EFFECT].start);
};

const changeEffect = (effectName) => {
  currentEffect = effectName;

  if (currentEffect === DEFAULT_EFFECT) {
    resetEffect();
    return;
  }

  const effect = EFFECTS[currentEffect];

  effectLevelContainerElement.classList.remove('hidden');

  effectLevelSliderElement.noUiSlider.updateOptions({
    range: {
      min: effect.min,
      max: effect.max,
    },
    step: effect.step,
  });

  effectLevelSliderElement.noUiSlider.set(effect.start);
};

const onEffectsListChange = (evt) => {
  if (evt.target.matches(EFFECT_INPUT_SELECTOR)) {
    changeEffect(evt.target.value);
  }
};

noUiSlider.create(effectLevelSliderElement, {
  range: {
    min: EFFECTS[DEFAULT_EFFECT].min,
    max: EFFECTS[DEFAULT_EFFECT].max,
  },
  start: EFFECTS[DEFAULT_EFFECT].start,
  step: EFFECTS[DEFAULT_EFFECT].step,
  connect: 'lower',
});

effectLevelSliderElement.noUiSlider.on('update', (values, handle) => {
  const value = Number(values[handle]);

  applyEffect(value);
});

function closeEditorModal() {
  editorModalElement.classList.add('hidden');
  pageBodyElement.classList.remove('modal-open');

  photoFormElement.reset();
  fileChooserElement.value = '';
  clearPreviewUrl();

  previewImageElement.src = DEFAULT_PREVIEW_SRC;
  validator.reset();

  changeScale(DEFAULT_SCALE);
  resetEffect();

  document.removeEventListener('keydown', onDocumentKeydown);
}

function onDocumentKeydown(evt) {
  if (!isEscapeKey(evt) || document.querySelector(MESSAGE_SELECTOR)) {
    return;
  }

  const isEditingText =
    document.activeElement === tagsInputElement ||
    document.activeElement === noteInputElement;

  if (!isEditingText) {
    evt.preventDefault();
    closeEditorModal();
  }
}

const openEditorModal = () => {
  editorModalElement.classList.remove('hidden');
  pageBodyElement.classList.add('modal-open');

  changeScale(DEFAULT_SCALE);
  resetEffect();

  document.addEventListener('keydown', onDocumentKeydown);
};

const onFileChooserChange = () => {
  const file = fileChooserElement.files[0];

  if (!file) {
    return;
  }

  clearPreviewUrl();

  previewUrl = URL.createObjectURL(file);
  previewImageElement.src = previewUrl;

  effectPreviewElements.forEach((previewElement) => {
    previewElement.style.backgroundImage = `url("${previewUrl}")`;
  });

  openEditorModal();
};

const onCloseButtonClick = (evt) => {
  evt.preventDefault();
  closeEditorModal();
};

const onPhotoFormSubmit = (evt) => {
  evt.preventDefault();

  if (!validator.validate()) {
    return;
  }

  const formData = new FormData(photoFormElement);

  submitButtonElement.disabled = true;

  uploadPhoto(formData)
    .then(() => {
      closeEditorModal();
      showSuccessMessage();
    })
    .catch(() => {
      showErrorMessage();
    })
    .finally(() => {
      submitButtonElement.disabled = false;
    });
};

fileChooserElement.addEventListener('change', onFileChooserChange);
closeButtonElement.addEventListener('click', onCloseButtonClick);
photoFormElement.addEventListener('submit', onPhotoFormSubmit);

scaleSmallerButtonElement.addEventListener('click', onScaleSmallerButtonClick);
scaleBiggerButtonElement.addEventListener('click', onScaleBiggerButtonClick);

effectsListElement.addEventListener('change', onEffectsListChange);
