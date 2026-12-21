import { openBigPicture } from './big-picture.js';

const PICTURE_TEMPLATE_ELEMENT = document.querySelector('#picture').content.querySelector('.picture');
const PICTURES_CONTAINER_ELEMENT = document.querySelector('.pictures');

let photos = [];

const createThumbnail = ({ id, url, description, likes, comments }) => {
  const pictureElement = PICTURE_TEMPLATE_ELEMENT.cloneNode(true);

  const imageElement = pictureElement.querySelector('.picture__img');

  imageElement.src = url;
  imageElement.alt = description;

  pictureElement.querySelector('.picture__likes').textContent = likes;
  pictureElement.querySelector('.picture__comments').textContent = comments.length;

  pictureElement.dataset.photoId = id;

  return pictureElement;
};

const onPicturesContainerClick = (evt) => {
  const thumbnailElement = evt.target.closest('.picture');

  if (!thumbnailElement || !PICTURES_CONTAINER_ELEMENT.contains(thumbnailElement)) {
    return;
  }

  evt.preventDefault();

  const photoId = Number(thumbnailElement.dataset.photoId);
  const selectedPhoto = photos.find((photo) => photo.id === photoId);

  if (selectedPhoto) {
    openBigPicture(selectedPhoto);
  }
};

const renderThumbnails = (photosData) => {
  photos = photosData;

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

PICTURES_CONTAINER_ELEMENT.addEventListener('click', onPicturesContainerClick);

export { renderThumbnails, clearThumbnails };
