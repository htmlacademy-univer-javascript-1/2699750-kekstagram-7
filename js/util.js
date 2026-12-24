const getRandomInteger = (firstNumber, secondNumber) => {
  const lower = Math.ceil(Math.min(firstNumber, secondNumber));
  const upper = Math.floor(Math.max(firstNumber, secondNumber));
  const result = Math.random() * (upper - lower + 1) + lower;

  return Math.floor(result);
};

const isEscapeKey = (evt) => evt.key === 'Escape';

const debounce = (callback, timeoutDelay = 500) => {
  let timeoutId;

  return (...parameters) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      callback(...parameters);
    }, timeoutDelay);
  };
};

export { getRandomInteger, isEscapeKey, debounce };
