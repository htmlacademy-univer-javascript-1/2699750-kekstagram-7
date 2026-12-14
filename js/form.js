import { isEscapeKey } from './util.js';
import { uploadPhoto } from './api.js';
import { showSuccessMessage, showErrorMessage } from './message.js';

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

const SCALE_MIN = 25;
const SCALE_MAX = 100;
const SCALE_STEP = 25;

const EFFECTS = {
  none: {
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

const pageBody = document.body;
const photoForm = document.querySelector('.img-upload__form');
const fileChooser = photoForm.querySelector('.img-upload__input');
const editorModal = photoForm.querySelector('.img-upload__overlay');
const closeButton = photoForm.querySelector('.img-upload__cancel');
const tagsInput = photoForm.querySelector('.text__hashtags');
const noteInput = photoForm.querySelector('.text__description');
const scaleSmallerButton = photoForm.querySelector('.scale__control--smaller');
const scaleBiggerButton = photoForm.querySelector('.scale__control--bigger');
const scaleValueInput = photoForm.querySelector('.scale__control--value');
const previewImage = photoForm.querySelector('.img-upload__preview img');
const DEFAULT_PREVIEW_SRC = 'img/upload-default-image.jpg';
let previewUrl = null;
const effectsList = photoForm.querySelector('.effects__list');
const effectLevelContainer = photoForm.querySelector('.img-upload__effect-level');
const effectLevelSlider = photoForm.querySelector('.effect-level__slider');
const effectLevelValue = photoForm.querySelector('.effect-level__value');
const submitButton = photoForm.querySelector('.img-upload__submit');

const validator = new Pristine(photoForm, PRISTINE_SETTINGS);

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

const changeScale = (value) => {
  const scale = Math.min(SCALE_MAX, Math.max(SCALE_MIN, value));

  scaleValueInput.value = `${scale}%`;
  previewImage.style.transform = `scale(${scale / 100})`;
};

const handleScaleSmallerClick = () => {
  const currentScale = parseInt(scaleValueInput.value, 10);
  changeScale(currentScale - SCALE_STEP);
};

const handleScaleBiggerClick = () => {
  const currentScale = parseInt(scaleValueInput.value, 10);
  changeScale(currentScale + SCALE_STEP);
};

let currentEffect = 'none';

const applyEffect = (value) => {
  const effect = EFFECTS[currentEffect];

  effectLevelValue.value = value;
  previewImage.style.filter = effect.filter(value);
};

const resetEffect = () => {
  currentEffect = 'none';
  effectLevelContainer.classList.add('hidden');
  previewImage.style.filter = '';

  effectLevelSlider.noUiSlider.set(EFFECTS.none.start);
};

const changeEffect = (effectName) => {
  currentEffect = effectName;

  if (currentEffect === 'none') {
    resetEffect();
    return;
  }

  const effect = EFFECTS[currentEffect];

  effectLevelContainer.classList.remove('hidden');

  effectLevelSlider.noUiSlider.updateOptions({
    range: {
      min: effect.min,
      max: effect.max,
    },
    step: effect.step,
  });

  effectLevelSlider.noUiSlider.set(effect.start);
};

const handleEffectChange = (event) => {
  if (event.target.matches('input[name="effect"]')) {
    changeEffect(event.target.value);
  }
};

noUiSlider.create(effectLevelSlider, {
  range: {
    min: EFFECTS.none.min,
    max: EFFECTS.none.max,
  },
  start: EFFECTS.none.start,
  step: EFFECTS.none.step,
  connect: 'lower',
});

effectLevelSlider.noUiSlider.on('update', (values, handle) => {
  const value = Number(values[handle]);

  applyEffect(value);
});

const closeEditorModal = () => {
  editorModal.classList.add('hidden');
  pageBody.classList.remove('modal-open');

  photoForm.reset();
  fileChooser.value = '';
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  previewImage.src = DEFAULT_PREVIEW_SRC;
  validator.reset();

  changeScale(100);
  resetEffect();

  document.removeEventListener('keydown', handleEscapePress);
};

function handleEscapePress(event) {
  if (
    !isEscapeKey(event) ||
    document.querySelector('.error, .success')
  ) {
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

  changeScale(100);
  resetEffect();

  document.addEventListener('keydown', handleEscapePress);
};

const handleFileChange = () => {
  const file = fileChooser.files[0];

  if (!file) {
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;

  openEditorModal();
};

const handleCloseClick = (evt) => {
  evt.preventDefault();
  closeEditorModal();
};


const handleFormSubmit = (event) => {
  event.preventDefault();

  if (!validator.validate()) {
    return;
  }

  const formData = new FormData(photoForm);

  submitButton.disabled = true;

  uploadPhoto(formData)
    .then(() => {
      closeEditorModal();
      showSuccessMessage();
    })
    .catch(() => {
      showErrorMessage();
    })
    .finally(() => {
      submitButton.disabled = false;
    });
};

fileChooser.addEventListener('change', handleFileChange);
closeButton.addEventListener('click', handleCloseClick);
photoForm.addEventListener('submit', handleFormSubmit);

scaleSmallerButton.addEventListener('click', handleScaleSmallerClick);
scaleBiggerButton.addEventListener('click', handleScaleBiggerClick);

effectsList.addEventListener('change', handleEffectChange);
