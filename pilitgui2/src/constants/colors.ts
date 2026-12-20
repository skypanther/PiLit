export interface ColorOption {
  label: string
  /** CSS color name, which the nodes also understand */
  value: string
}

// Saved shows refer to colors by position (`colorIndex`), so add new colors at the end
export const colors: ColorOption[] = [
  { label: 'Black / Off', value: 'black' },
  { label: 'White', value: 'white' },
  { label: 'Snow', value: 'snow' },
  { label: 'Silver', value: 'silver' },
  { label: 'Gray', value: 'gray' },
  { label: 'Dark Gray', value: 'darkgray' },
  { label: 'Red', value: 'red' },
  { label: 'Crimson', value: 'crimson' },
  { label: 'Dark Magenta', value: 'darkmagenta' },
  { label: 'Dark Red', value: 'darkred' },
  { label: 'Magenta', value: 'magenta' },
  { label: 'Maroon', value: 'maroon' },
  { label: 'Orange', value: 'orange' },
  { label: 'Orange Red', value: 'orangered' },
  { label: 'Dark Orange', value: 'darkorange' },
  { label: 'Yellow', value: 'yellow' },
  { label: 'Gold', value: 'gold' },
  { label: 'Green', value: 'green' },
  { label: 'Lime', value: 'lime' },
  { label: 'Dark Green', value: 'darkgreen' },
  { label: 'Forest Green', value: 'forestgreen' },
  { label: 'Cyan', value: 'cyan' },
  { label: 'Dark Cyan', value: 'darkcyan' },
  { label: 'Blue', value: 'blue' },
  { label: 'Deep Sky Blue', value: 'deepskyblue' },
  { label: 'Royal Blue', value: 'royalblue' },
  { label: 'Sky Blue', value: 'skyblue' },
  { label: 'Dark Blue', value: 'darkblue' },
  { label: 'Navy', value: 'navy' },
  { label: 'Blue Violet', value: 'blueviolet' },
  { label: 'Purple', value: 'purple' },
  { label: 'Violet', value: 'violet' },
  { label: 'Indigo', value: 'indigo' },
  { label: 'Dark Violet', value: 'darkviolet' },
]
