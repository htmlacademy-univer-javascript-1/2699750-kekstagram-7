import { openBigPicture } from './big-picture.js';

const PICTURE_TEMPLATE_ELEMENT = document.querySelector('#picture').content.querySelector('.picture');
const PICTURES_CONTAINER_ELEMENT = document.querySelector('.pictures');

const createThumbnail = (photo) => {
  const { url, description, likes, comments } = photo;

  const pictureElement = PICTURE_TEMPLATE_ELEMENT.cloneNode(true);

  const imageElement = pictureElement.querySelector('.picture__img');

  imageElement.src = url;
  imageElement.alt = description;

  pictureElement.querySelector('.picture__likes').textContent = likes;
  pictureElement.querySelector('.picture__comments').textContent = comments.length;

  const onThumbnailClick = (evt) => {
    evt.preventDefault();
    openBigPicture(photo);
  };

  pictureElement.addEventListener('click', onThumbnailClick);

  return pictureElement;
};

const renderThumbnails = (photos) => {
  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    fragment.append(createThumbnail(photo));
  });

  PICTURES_CONTAINER_ELEMENT.append(fragment);
};

const clearThumbnails = () => {
  const thumbnailElements = PICTURES_CONTAINER_ELEMENT.querySelectorAll('.picture');

  thumbnailElements.forEach((thumbnailElement) => {
    thumbnailElement.remove();
  });
};

export { renderThumbnails, clearThumbnails };
