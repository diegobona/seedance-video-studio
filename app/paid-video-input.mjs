export function validPaidVideoInput(mode, count) {
  return mode === 'text' ? count === 0 : mode === 'reference' ? count >= 1 && count <= 9 : mode === 'frames' ? count >= 1 && count <= 2 : false;
}
