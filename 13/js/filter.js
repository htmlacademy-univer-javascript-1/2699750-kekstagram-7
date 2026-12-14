
import { renderThumbnails, clearThumbnails } from './thumbnail.js';
import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;

const filtersForm = document.querySelector('.img-filters__form');
const filterButtons = filtersForm.querySelectorAll('.img-filters__button');

const getRandomPhotos = (photos) => {
  const shuffledPhotos = photos.slice();

  for (let i = shuffledPhotos.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    [shuffledPhotos[i], shuffledPhotos[randomIndex]] =
      [shuffledPhotos[randomIndex], shuffledPhotos[i]];
  }

  return shuffledPhotos.slice(0, RANDOM_PHOTOS_COUNT);
};

const getDiscussedPhotos = (photos) =>
  photos.slice().sort((firstPhoto, secondPhoto) =>
    secondPhoto.comments.length - firstPhoto.comments.length
  );

const renderFilteredPhotos = debounce((filterId, photos) => {
  let filteredPhotos = photos;

  if (filterId === 'filter-random') {
    filteredPhotos = getRandomPhotos(photos);
  }

  if (filterId === 'filter-discussed') {
    filteredPhotos = getDiscussedPhotos(photos);
  }

  clearThumbnails();
  renderThumbnails(filteredPhotos);
});

const onFilterClick = (evt, photos) => {
  const clickedButton = evt.target.closest('.img-filters__button');

  if (!clickedButton) {
    return;
  }

  filterButtons.forEach((button) => {
    button.classList.remove('img-filters__button--active');
  });

  clickedButton.classList.add('img-filters__button--active');

  renderFilteredPhotos(clickedButton.id, photos);
};

const initFilters = (photos) => {
  filtersForm.addEventListener('click', (evt) => {
    onFilterClick(evt, photos);
  });
};

export { initFilters };
