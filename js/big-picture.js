import { isEscapeKey } from './util.js';

const COMMENTS_PORTION = 5;

const bigPictureElement = document.querySelector('.big-picture');
const bigPictureImageElement = bigPictureElement.querySelector('.big-picture__img img');
const likesCountElement = bigPictureElement.querySelector('.likes-count');
const commentShownCountElement = bigPictureElement.querySelector('.social__comment-shown-count');
const commentsCountElement = bigPictureElement.querySelector('.social__comment-total-count');
const socialCaptionElement = bigPictureElement.querySelector('.social__caption');
const socialCommentsElement = bigPictureElement.querySelector('.social__comments');
const commentsLoaderElement = bigPictureElement.querySelector('.comments-loader');
const commentCountElement = bigPictureElement.querySelector('.social__comment-count');
const bigPictureCloseButtonElement = bigPictureElement.querySelector('.big-picture__cancel');
const commentTemplateElement = socialCommentsElement.querySelector('.social__comment');

let currentComments = [];
let shownCommentsCount = 0;

const createComment = ({ avatar, name, message }) => {
  const commentElement = commentTemplateElement.cloneNode(true);
  const commentPictureElement = commentElement.querySelector('.social__picture');

  commentPictureElement.src = avatar;
  commentPictureElement.alt = name;
  commentElement.querySelector('.social__text').textContent = message;

  return commentElement;
};

const renderCommentsPortion = () => {
  const fragment = document.createDocumentFragment();

  const nextComments = currentComments.slice(
    shownCommentsCount,
    shownCommentsCount + COMMENTS_PORTION
  );

  nextComments.forEach((comment) => {
    fragment.append(createComment(comment));
  });

  socialCommentsElement.append(fragment);

  shownCommentsCount = Math.min(
    shownCommentsCount + COMMENTS_PORTION,
    currentComments.length
  );

  commentShownCountElement.textContent = shownCommentsCount;
  commentsCountElement.textContent = currentComments.length;

  if (shownCommentsCount >= currentComments.length) {
    commentsLoaderElement.classList.add('hidden');
  }
};

const closeBigPicture = () => {
  bigPictureElement.classList.add('hidden');
  document.body.classList.remove('modal-open');

  document.removeEventListener('keydown', onDocumentKeydown);
};

function onDocumentKeydown(evt) {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeBigPicture();
  }
}

const onCloseButtonClick = () => {
  closeBigPicture();
};

const onCommentsLoaderClick = () => {
  renderCommentsPortion();
};

const openBigPicture = (photo) => {
  currentComments = photo.comments;
  shownCommentsCount = 0;

  bigPictureImageElement.src = photo.url;
  bigPictureImageElement.alt = photo.description;
  likesCountElement.textContent = photo.likes;
  socialCaptionElement.textContent = photo.description;

  socialCommentsElement.replaceChildren();
  commentsLoaderElement.classList.remove('hidden');
  commentCountElement.classList.remove('hidden');

  renderCommentsPortion();

  bigPictureElement.classList.remove('hidden');
  document.body.classList.add('modal-open');

  document.addEventListener('keydown', onDocumentKeydown);
};

bigPictureCloseButtonElement.addEventListener('click', onCloseButtonClick);
commentsLoaderElement.addEventListener('click', onCommentsLoaderClick);

export { openBigPicture };
