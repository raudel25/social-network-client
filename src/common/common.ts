// Photos are public, so the URL carries no token (it would end up in logs)
export function displayPhoto(id?: number) {
  if (!id) return "";

  return `${process.env.REACT_APP_API_URL}/photo/${id}`;
}

export function isStringANumber(value: string): boolean {
  const regex = /^-?\d+(\.\d+)?$/;
  return regex.test(value);
}
