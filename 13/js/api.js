
const SERVER_ADDRESS = 'https://29.javascript.htmlacademy.pro/kekstagram';

const loadPhotos = async () => {
  const response = await fetch(`${SERVER_ADDRESS}/data`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить фотографии');
  }

  return response.json();
};

const uploadPhoto = async (formData) => {
  const response = await fetch(SERVER_ADDRESS, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Не удалось отправить фотографию');
  }

  return response;
};

export { loadPhotos, uploadPhoto };
