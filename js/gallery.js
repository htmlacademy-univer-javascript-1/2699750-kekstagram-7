
import { loadPhotos } from './api.js';
import { renderThumbnails } from './thumbnail.js';
import { initFilters } from './filter.js';

const picturesSectionElement = document.querySelector('.pictures');
const filtersElement = document.querySelector('.img-filters');

const showLoadError = () => {
  const errorElement = document.createElement('p');

  errorElement.classList.add('data-error');
  errorElement.textContent =
    'Не удалось загрузить фотографии. Попробуйте обновить страницу.';

  picturesSectionElement.before(errorElement);
};

const loadGallery = () => {
  loadPhotos()
    .then((photos) => {
      renderThumbnails(photos);
      initFilters(photos);

      filtersElement.classList.remove('img-filters--inactive');
    })
    .catch(() => {
      showLoadError();
    });
};

export { loadGallery };
