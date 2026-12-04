export const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export function button(label: string, action: () => void) {
  const element = document.createElement('button');
  element.textContent = label;
  element.addEventListener('click', action);
  document.querySelector('#fixture')?.append(element);
}
