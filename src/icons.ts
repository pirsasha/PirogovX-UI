export type IconName = 'curtains' | 'kettle' | 'bathtub' | 'aircon' | 'lamp' | 'tv';
export type IconState = 'on' | 'off' | 'open' | 'closed';
/** Local bundled image URL: icons are installed alongside the UI JavaScript file. */
export function deviceIcon(name: IconName, state: IconState = 'off'): string {
  const canonical = name === 'curtains'
    ? (state === 'open' || state === 'on' ? 'open' : 'closed')
    : (state === 'open' || state === 'on' ? 'on' : 'off');
  return import.meta.url.slice(0, import.meta.url.lastIndexOf("/") + 1) + `pirogovx-icons/${name}-${canonical}.${name === 'curtains' ? 'png' : 'svg'}`;
}




