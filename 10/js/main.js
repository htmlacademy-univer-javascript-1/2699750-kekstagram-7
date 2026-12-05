import { createPhotos } from './data.js';
import { renderThumbnails } from './thumbnail.js';
import './form.js';
const photos = createPhotos();
renderThumbnails(photos);
