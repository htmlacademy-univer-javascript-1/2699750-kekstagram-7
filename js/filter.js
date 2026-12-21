import { renderThumbnails, clearThumbnails } from './thumbnail.js';
import { debounce, getRandomInteger } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const ACTIVE_CLASS = 'img-filters__button--active';
const DEBOUNCE_DELAY = 500;
const FILTER_RANDOM_ID = 'filter-random';
const FILTER_DISCUSSED_ID = 'filter-discussed';

const filtersFormElement = document.querySelector('.img-filters__form');

const getRandomPhotos = (photos) => {
  const shuffledPhotos = photos.slice();
  const photosCount = Math.min(shuffledPhotos.length, RANDOM_PHOTOS_COUNT);

  for (let i = 0; i < photosCount; i++) {
    const randomIndex = getRandomInteger(i, shuffledPhotos.length - 1);

    [shuffledPhotos[i], shuffledPhotos[randomIndex]] =
      [shuffledPhotos[randomIndex], shuffledPhotos[i]];
  }

  return shuffledPhotos.slice(0, photosCount);
};

const getDiscussedPhotos = (photos) =>
  photos.slice().sort((firstPhoto, secondPhoto) =>
    secondPhoto.comments.length - firstPhoto.comments.length
  );

const renderFilteredPhotos = debounce((filterId, photos) => {
  let filteredPhotos = photos;

  if (filterId === FILTER_RANDOM_ID) {
    filteredPhotos = getRandomPhotos(photos);
  }

  if (filterId === FILTER_DISCUSSED_ID) {
    filteredPhotos = getDiscussedPhotos(photos);
  }

  clearThumbnails();
  renderThumbnails(filteredPhotos);
}, DEBOUNCE_DELAY);

const updateActiveButton = (clickedButtonElement) => {
  const activeButtonElement = filtersFormElement.querySelector(`.${ACTIVE_CLASS}`);

  if (activeButtonElement) {
    activeButtonElement.classList.remove(ACTIVE_CLASS);
  }

  clickedButtonElement.classList.add(ACTIVE_CLASS);
};

const initFilters = (photos) => {
  const onFiltersFormClick = (evt) => {
    const clickedButtonElement = evt.target.closest('.img-filters__button');

    if (!clickedButtonElement) {
      return;
    }

    updateActiveButton(clickedButtonElement);
    renderFilteredPhotos(clickedButtonElement.id, photos);
  };

  filtersFormElement.addEventListener('click', onFiltersFormClick);
};

export { initFilters };
