
import { loadPhotos } from './api.js';
import { renderThumbnails } from './thumbnail.js';
import { initFilters } from './filter.js';

const picturesSection = document.querySelector('.pictures');

const showLoadError = () => {
  const errorElement = document.createElement('p');

  errorElement.classList.add('data-error');
  errorElement.textContent =
    'Не удалось загрузить фотографии. Попробуйте обновить страницу.';

  picturesSection.before(errorElement);
};

const loadGallery = () => {
  loadPhotos()
    .then((photos) => {
      renderThumbnails(photos);

      initFilters(photos);

      document.querySelector('.img-filters')
        .classList.remove('img-filters--inactive');
    })
    .catch(() => {
      showLoadError();
    });
};

export { loadGallery };
